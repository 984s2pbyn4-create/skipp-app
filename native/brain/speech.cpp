#include "c-api.h"
#include "onnxruntime_cxx_api.h"
#include <algorithm>
#include <complex>
#include <fstream>
#include <memory>
#include <vector>
#include <string>
#include <cmath>
#include <stdint.h>
using namespace std;
namespace {
// OpenVoice V2 uses a periodic Hann window and reflection at both edges.
vector<float> spectra(const float *pcm,int n) {
    constexpr int N=1024;
    int frames=n/256;
    vector<float> out(513*frames);
    complex<float> a[N],w[N/2];
    float hann[N];
    for(int i=0;i<N/2;i++) w[i]=polar(1.f,float(-6.28318530718*i/N));
    for(int i=0;i<N;i++) hann[i]=.5f-.5f*cos(6.28318530718*i/N);
    for(int t=0;t<frames;t++){
        for(int i=0,j=0;i<N;i++){
            int p=abs(256*t+i-384);
            a[j]=pcm[p<n?p:2*n-p-2]*hann[i];
            int b=N/2;while(j&b){j^=b;b>>=1;}j|=b;
        }
        for(int h=1;h<N;h*=2)for(int j=0;j<N;j+=2*h)for(int k=0;k<h;k++){
            auto u=a[j+k],v=a[j+h+k]*w[k*N/(2*h)];
            a[j+k]=u+v;a[j+h+k]=u-v;
        }
        for(int k=0;k<=512;k++)out[k*frames+t]=sqrt(norm(a[k])+1e-6f);
    }
    return out;
}
struct Reader {
    Ort::Env env{ORT_LOGGING_LEVEL_ERROR,"reader"};
    Ort::Session convert{nullptr};
    unique_ptr<const SherpaOnnxOfflineTts,decltype(&SherpaOnnxDestroyOfflineTts)> tts{nullptr,SherpaOnnxDestroyOfflineTts};
    float voices[512];
    string modelPath;
    Reader(string dir) {
        if(!ifstream(dir+"profile.bin",ios::binary).read((char*)voices,sizeof voices))throw runtime_error("profile");
        string net=dir+"ru_RU-ruslan-medium.onnx",tokens=dir+"tokens.txt",data=dir+"espeak-ng-data";
        SherpaOnnxOfflineTtsConfig c{};
        c.model.vits={net.c_str(),nullptr,tokens.c_str(),data.c_str(),.50f,.333f,1.f,nullptr};
        c.model.num_threads=2;c.model.provider="cpu";c.max_num_sentences=1;c.silence_scale=.65;
        tts.reset(SherpaOnnxCreateOfflineTts(&c));
        if(!tts)throw runtime_error("piper");
        modelPath=dir+"tone_color.onnx";
    }
    void warm(){
        if(convert)return;
        Ort::SessionOptions opts;
        opts.SetIntraOpNumThreads(2);opts.DisableCpuMemArena();opts.DisableMemPattern();
        convert=Ort::Session(env,modelPath.c_str(),opts);
    }
    vector<short> speak(string text,float speed,bool quick=false){
        unique_ptr<const SherpaOnnxGeneratedAudio,decltype(&SherpaOnnxDestroyOfflineTtsGeneratedAudio)> a(
          SherpaOnnxOfflineTtsGenerate(tts.get(),text.c_str(),0,speed),SherpaOnnxDestroyOfflineTtsGeneratedAudio);
        if(!a||a->n<1024||a->n>22050*25||a->sample_rate!=22050)throw runtime_error("pcm");
        if(quick){
            vector<short> pcm(a->n);
            for(int i=0;i<a->n;i++)pcm[i]=short(clamp(a->samples[i],-1.f,1.f)*30000);
            return pcm;
        }
        warm();
        auto spec=spectra(a->samples,a->n);
        auto m=Ort::MemoryInfo::CreateCpu(OrtArenaAllocator,OrtMemTypeDefault);
        int64_t n=a->n/256,dims[]={1,513,n},voice[]={1,256,1},one[]={1};
        float tau=.30f;
        Ort::Value v[]={
          Ort::Value::CreateTensor<float>(m,spec.data(),spec.size(),dims,3),
          Ort::Value::CreateTensor<int64_t>(m,&n,1,one,1),
          Ort::Value::CreateTensor<float>(m,voices,256,voice,3),
          Ort::Value::CreateTensor<float>(m,voices+256,256,voice,3),
          Ort::Value::CreateTensor<float>(m,&tau,1,one,1)};
        const char* names[]={"audio","audio_length","src_tone","dest_tone","tau"};
        const char* outputs[]={"converted_audio"};
        auto r=convert.Run(Ort::RunOptions{nullptr},names,v,5,outputs,1);
        auto count=r[0].GetTensorTypeAndShapeInfo().GetElementCount();
        const float *y=r[0].GetTensorData<float>();
        float peak=.2f;
        for(size_t i=0;i<count;i++)peak=max(peak,abs(y[i]));
        vector<short> out(count);
        for(size_t i=0;i<count;i++)out[i]=short(y[i]*29200/peak*min<size_t>({i,count-i,180})/180.f);
        return out;
    }
};
}
#ifdef __ANDROID__
#include <jni.h>
static unique_ptr<Reader> reader;
extern "C" JNIEXPORT void JNICALL Java_ru_skipp_app_Reader_release(JNIEnv*,jclass){reader.reset();}
extern "C" JNIEXPORT jbyteArray JNICALL Java_ru_skipp_app_Reader_render(JNIEnv* e,jclass,jstring dir,jbyteArray text,jfloat speed,jboolean quick){
    try{
        if(!reader){
            auto s=e->GetStringUTFChars(dir,nullptr);string path(s);e->ReleaseStringUTFChars(dir,s);
            reader=make_unique<Reader>(path);
        }
        if(!text){if(!quick)reader->warm();return nullptr;}
        string msg(e->GetArrayLength(text),' ');
        e->GetByteArrayRegion(text,0,msg.size(),reinterpret_cast<jbyte*>(msg.data()));
        auto y=reader->speak(msg,speed,quick);
        auto data=e->NewByteArray(y.size()*2);
        if(data)e->SetByteArrayRegion(data,0,y.size()*2,reinterpret_cast<jbyte*>(y.data()));
        return data;
    }catch(...){reader.reset();return nullptr;}
}
#else
#include <iostream>
int main(int argc,char**argv){
    Reader r("./");string s;
    while(getline(cin,s)){auto y=r.speak(s,1.04f,argc>1);cout.write((char*)y.data(),2*y.size());}
}
#endif
