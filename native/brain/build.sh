#!/usr/bin/env bash
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
curl -fsSL --retry 3 https://codeload.github.com/ggml-org/llama.cpp/tar.gz/refs/tags/b6500 -o "$tmp/llama.tgz"
curl -fsSL --retry 3 https://repo.maven.apache.org/maven2/com/alphacephei/vosk-android/0.3.47/vosk-android-0.3.47.aar -o "$tmp/vosk.aar"
echo "f2a188b194f25178460eecda7a7619b34d0b53421588faa2e6f0287a96674f28  $tmp/llama.tgz" | sha256sum -c -
echo "e3b82bb877753569f5e5f007807e4bc6165c34ba04e772d1df93552af0d27ffa  $tmp/vosk.aar" | sha256sum -c -
tar -xzf "$tmp/llama.tgz" -C "$tmp"
ndk=$(ls -d "$ANDROID_HOME"/ndk/* | sort -V | tail -1)
src="$tmp/llama.cpp-b6500"
dest=android/app/src/main
mkdir -p "$dest/assets/licenses"
cp "$src/LICENSE" "$dest/assets/licenses/llama.cpp.txt"
cp /usr/share/common-licenses/Apache-2.0 "$dest/assets/licenses/Apache-2.0.txt"
echo 'Vosk API 0.3.47 and Russian model 0.22, Alpha Cephei. Qwen3 0.6B and 1.7B, Qwen Team, GGUF by Unsloth. Apache License 2.0. Model downloads are optional.' > "$dest/assets/licenses/NOTICE.txt"
curl -fsSL --retry 3 https://github.com/k2-fsa/sherpa-onnx/releases/download/v1.12.28/sherpa-onnx-v1.12.28-android.tar.bz2 -o "$tmp/android.tbz"
curl -fsSL --retry 3 https://raw.githubusercontent.com/k2-fsa/sherpa-onnx/v1.12.28/sherpa-onnx/c-api/c-api.h -o "$tmp/c-api.h"
for h in onnxruntime_c_api.h onnxruntime_cxx_api.h onnxruntime_cxx_inline.h onnxruntime_float16.h;do
  curl -fsSL --retry 3 "https://raw.githubusercontent.com/microsoft/onnxruntime/v1.17.1/include/onnxruntime/core/session/$h" -o "$tmp/$h"
done
(cd "$tmp" && sha256sum -c - <<'HASH'
8a7342a6b2081baf93d85e1e4e5578e9d269e6bbeae2d749d978a1f15ae6278c  android.tbz
47c30e8f60e8cd78ca34acac2623f33aec3a3dc93b1994d36ec789db06e1d9de  c-api.h
7e47eb78563da119f740dc0ddfda96800e779e0bcbd169a9a49e9c10746c4cd5  onnxruntime_c_api.h
5cfb60c7222086b89724d3168267ab25af9951e15864bf54a8fdf7429b771021  onnxruntime_cxx_api.h
d8b059c29ef378eee31c0b4d54347489a0e3abe1a4135c7a19c49b32661bfbc3  onnxruntime_cxx_inline.h
ecdcb4a53176c8b3bbcf674788fcf5ec923fb2b5c762c3f6cfb56fdb6c259aa1  onnxruntime_float16.h
HASH
)
tar xjf "$tmp/android.tbz" -C "$tmp"
echo 'Sherpa-ONNX v1.12.28 (Apache 2.0) https://github.com/k2-fsa/sherpa-onnx' >> "$dest/assets/licenses/NOTICE.txt"
curl -fsSL --retry 3 https://raw.githubusercontent.com/microsoft/onnxruntime/v1.17.1/LICENSE -o "$dest/assets/licenses/onnxruntime.txt"
curl -fsSL --retry 3 https://raw.githubusercontent.com/microsoft/onnxruntime/v1.17.1/ThirdPartyNotices.txt -o "$dest/assets/licenses/onnxruntime-notices.txt"
for abi in arm64-v8a x86_64 armeabi-v7a; do
  out="$dest/jniLibs/$abi"
  mkdir -p "$out"
  unzip -p "$tmp/vosk.aar" "jni/$abi/libvosk.so" > "$out/libvosk.so"
  cmake -S native/brain -B "$tmp/$abi" -G Ninja -DCMAKE_BUILD_TYPE=Release \
    -DCMAKE_TOOLCHAIN_FILE="$ndk/build/cmake/android.toolchain.cmake" -DANDROID_ABI="$abi" \
    -DANDROID_PLATFORM=android-24 -DANDROID_STL=c++_static -DANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON \
    -DSPEECH_DIR="$tmp" -DLLAMA_DIR="$src" -DGGML_CPU_ARM_ARCH=armv8-a
  cmake --build "$tmp/$abi" --target sergeant -j 3
  if [ "$abi" != armeabi-v7a ];then
    cp "$tmp/jniLibs/$abi"/{libonnxruntime.so,libsherpa-onnx-c-api.so} "$out/"
    "$ndk/toolchains/llvm/prebuilt/linux-x86_64/bin/llvm-strip" --strip-unneeded "$tmp/$abi/libreader.so" -o "$out/libreader.so"
  fi
  "$ndk/toolchains/llvm/prebuilt/linux-x86_64/bin/llvm-strip" --strip-unneeded "$tmp/$abi/libsergeant.so" -o "$out/libsergeant.so"
done
