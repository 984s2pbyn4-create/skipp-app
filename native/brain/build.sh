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
for abi in arm64-v8a x86_64 armeabi-v7a; do
  out="$dest/jniLibs/$abi"
  mkdir -p "$out"
  unzip -p "$tmp/vosk.aar" "jni/$abi/libvosk.so" > "$out/libvosk.so"
  cmake -S native/brain -B "$tmp/$abi" -G Ninja -DCMAKE_BUILD_TYPE=Release \
    -DCMAKE_TOOLCHAIN_FILE="$ndk/build/cmake/android.toolchain.cmake" -DANDROID_ABI="$abi" \
    -DANDROID_PLATFORM=android-24 -DANDROID_STL=c++_static -DANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON \
    -DLLAMA_DIR="$src" -DGGML_CPU_ARM_ARCH=armv8-a
  cmake --build "$tmp/$abi" --target sergeant -j 3
  "$ndk/toolchains/llvm/prebuilt/linux-x86_64/bin/llvm-strip" --strip-unneeded "$tmp/$abi/libsergeant.so" -o "$out/libsergeant.so"
done
