#include <atomic>
#include <algorithm>
#include <memory>
#include <stdexcept>
#include <string>
#include <vector>
#include <functional>
#include <chrono>
#include <mutex>
using namespace std;
static atomic<bool> cancelled{false};
#ifdef HAVE_LLM
#include "llama.h"
static llama_model *model=nullptr;
static string path;
static once_flag initOnce;
static void unload(){
    if(model)llama_model_free(model);
    model=nullptr;path.clear();
}
static string infer(const string &file,const string &prompt,int threads,int limit,
                    const function<void(const string&)> &emit){
    call_once(initOnce,[]{llama_backend_init();});
    if(!model || file!=path){
        unload();
        auto mp=llama_model_default_params();
        mp.n_gpu_layers=0;mp.use_mmap=true;
        mp.progress_callback=[](float,void*){return !cancelled.load();};
        model=llama_model_load_from_file(file.c_str(),mp);
        if(!model)throw runtime_error("model");
        path=file;
    }
    const auto *v=llama_model_get_vocab(model);
    auto cp=llama_context_default_params();
    cp.n_ctx=4096;cp.n_batch=128;cp.n_ubatch=128;
    cp.n_threads=cp.n_threads_batch=threads;
    cp.abort_callback=[](void*){return cancelled.load();};
    vector<llama_token> ids(cp.n_ctx);
    int n=llama_tokenize(v,prompt.data(),prompt.size(),ids.data(),ids.size(),false,true);
    if(n<=0||n+limit>=int(cp.n_ctx))throw runtime_error("length");
    unique_ptr<llama_context,decltype(&llama_free)> ctx(llama_init_from_model(model,cp),llama_free);
    if(!ctx)throw runtime_error("memory");
    auto step=[&](llama_token *in,int count){
        if(cancelled.load()||llama_decode(ctx.get(),llama_batch_get_one(in,count))!=0)throw runtime_error("decode");
    };
    for(int at=0;at<n;at+=128)step(ids.data()+at,min(n-at,128));
    unique_ptr<llama_sampler,decltype(&llama_sampler_free)> sam(llama_sampler_chain_init(llama_sampler_chain_default_params()),llama_sampler_free);
    llama_sampler_chain_add(sam.get(),llama_sampler_init_top_k(32));
    llama_sampler_chain_add(sam.get(),llama_sampler_init_penalties(64,1.10f,0.0f,0.0f));
    llama_sampler_chain_add(sam.get(),llama_sampler_init_top_p(.87f,1));
    llama_sampler_chain_add(sam.get(),llama_sampler_init_temp(.38f));
    llama_sampler_chain_add(sam.get(),llama_sampler_init_dist(42));
    string out;
    auto last=chrono::steady_clock::now();
    for(int i=0;i<limit&&!cancelled.load();i++){
        auto id=llama_sampler_sample(sam.get(),ctx.get(),-1);
        if(llama_vocab_is_eog(v,id))break;
        char buf[2048];
        int len=llama_token_to_piece(v,id,buf,sizeof(buf),0,false);
        if(len<=0)break;
        out.append(buf,len);
        auto now=chrono::steady_clock::now();
        if(now-last>chrono::milliseconds(175)){emit(out);last=now;}
        if(i+1<limit)step(&id,1);
    }
    return out;
}
#endif
#ifdef __ANDROID__
#include <jni.h>
#include <dlfcn.h>
#define JNI(name) extern "C" JNIEXPORT
#define AI(name) Java_ru_skipp_app_Brain_##name
static string str(JNIEnv *env,jstring s){
    auto p=env->GetStringUTFChars(s,nullptr);string r(p);env->ReleaseStringUTFChars(s,p);return r;
}
static jbyteArray arr(JNIEnv *e,const string &s){
    auto a=e->NewByteArray(s.size());
    if(a)e->SetByteArrayRegion(a,0,s.size(),reinterpret_cast<const jbyte*>(s.data()));
    return a;
}
JNI(reset) void JNICALL AI(reset)(JNIEnv*,jobject){cancelled=false;}
JNI(halt) void JNICALL AI(halt)(JNIEnv*,jobject){cancelled=true;}
JNI(freeModel) void JNICALL AI(freeModel)(JNIEnv*,jobject){
#ifdef HAVE_LLM
    unload();
#endif
}
JNI(generate) jbyteArray JNICALL AI(generate)(JNIEnv*e,jobject self,jstring f,jbyteArray input,jint nt,jint limit){
#ifdef HAVE_LLM
    try{
        string p(e->GetArrayLength(input),' ');
        e->GetByteArrayRegion(input,0,p.size(),reinterpret_cast<jbyte*>(p.data()));
        auto mid=e->GetMethodID(e->GetObjectClass(self),"partial","([B)V");
        if(!mid)return nullptr;
        return arr(e,infer(str(e,f),p,nt,limit,[&](const string&s){
            auto a=arr(e,s);e->CallVoidMethod(self,mid,a);e->DeleteLocalRef(a);
        }));
    }catch(const exception &x){e->ThrowNew(e->FindClass("java/lang/IllegalStateException"),x.what());}
#endif
    return nullptr;
}
// Vosk C API. Kept separate from llama so offline dictation also works on 32-bit phones.
static void *lib=nullptr,*acoustic=nullptr,*recognizer=nullptr;
template<class F>static F sym(const char *n){
    auto f=reinterpret_cast<F>(dlsym(lib,n));if(!f)throw runtime_error(n);return f;
}
JNI(endMic) void JNICALL AI(endMic)(JNIEnv*,jobject){
    try{
        if(recognizer)sym<void(*)(void*)>("vosk_recognizer_free")(recognizer);
        if(acoustic)sym<void(*)(void*)>("vosk_model_free")(acoustic);
    }catch(...){}
    recognizer=acoustic=nullptr;
}
JNI(startMic) jboolean JNICALL AI(startMic)(JNIEnv*e,jobject,jstring f){
    if(!lib)lib=dlopen("libvosk.so",RTLD_NOW|RTLD_LOCAL);
    if(!lib)return false;
    try{
        sym<void(*)(int)>("vosk_set_log_level")(-1);
        acoustic=sym<void*(*)(const char*)>("vosk_model_new")(str(e,f).c_str());
        if(acoustic)recognizer=sym<void*(*)(void*,float)>("vosk_recognizer_new")(acoustic,16000.f);
        return recognizer!=nullptr;
    }catch(...){return false;}
}
JNI(audio) jstring JNICALL AI(audio)(JNIEnv *e,jobject,jshortArray data,jint len){
    if(!recognizer||len<0||len>e->GetArrayLength(data))return nullptr;
    try{
        vector<short> pcm(len);
        if(len)e->GetShortArrayRegion(data,0,len,pcm.data());
        int state=len?sym<int(*)(void*,const short*,int)>("vosk_recognizer_accept_waveform_s")(recognizer,pcm.data(),len):1;
        if(!state)return nullptr;
        const char* text=sym<const char*(*)(void*)>(len?"vosk_recognizer_result":"vosk_recognizer_final_result")(recognizer);
        return text?e->NewStringUTF(text):nullptr;
    }catch(...){return nullptr;}
}
#else
#include <iostream>
int main(int argc,char **argv){
    string s((istreambuf_iterator<char>(cin)),{});
    cout<<infer(argv[1],s,3,200,[](auto&) {})<<endl;
    unload();
}
#endif
