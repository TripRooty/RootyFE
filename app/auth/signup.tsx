import React, { useRef, useState, useEffect } from "react";
import { View, Text, TextInput, Platform, useWindowDimensions, Keyboard } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { User, Mail, LockKeyhole, Eye, EyeOff } from "lucide-react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { router } from "expo-router";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import GoogleButton from "@/components/ui/GoogleButton";
import { BizError } from "@/services/api/dto";
import { signup } from "@/services/api/auth";
import { useAuth } from "@/providers/AuthProvider";

export default function SignupScreen() {
  const insets = useSafeAreaInsets();
  const { height: screenH } = useWindowDimensions();
  const viewport = Math.max(0, screenH - insets.top - insets.bottom);

  // 키보드가 있을 때만 스크롤 허용
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const onShow = () => setKeyboardVisible(true);
    const onHide = () => setKeyboardVisible(false);
    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);
    return () => { showSub.remove(); hideSub.remove(); };
  }, []);

  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");

  const [nicknameError, setNicknameError] = useState("");
  const [emailError, setEmailError] = useState("");

  const emailRef = useRef<TextInput>(null);
  const pwRef = useRef<TextInput>(null);
  const pw2Ref = useRef<TextInput>(null);

  const isPasswordEqual = pw === "" || pw2 === "" || pw === pw2 ? "" : "비밀번호가 일치하지 않습니다.";
  const canSubmit = nickname !== "" && email !== "" && pw !== "" && pw2 !== "";
  const { signIn } = useAuth();

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* 배경 그라디언트 고정 */}
      <LinearGradient
        colors={["#EAF2FF", "#FFFFFF"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 220 }}
      />

      {/* 키보드 영역 제외 + 자동 스크롤 */}
      <KeyboardAwareScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.select({ ios: "interactive", android: "on-drag" })}
        // contentContainerStyle={{ height: viewport }}   // ★ 화면 높이 고정
        bottomOffset={insets.bottom}               // 버튼 가림 방지
        scrollEnabled={keyboardVisible}                 // 키보드 있을 때만 스크롤
        showsVerticalScrollIndicator={keyboardVisible}
        alwaysBounceVertical={false}
        className="h-screen"
      >
        {/* ★ 내부는 flex 레이아웃: 헤더 / 메인(폼, flex-1) / 푸터 */}
        <View style={{ height: viewport }} className="px-4">
          {/* 헤더 */}
          <View style={{ paddingTop: 24 }}>
            <View className="items-center mt-6 mb-6">
              <Text className="text-[40px] leading-[52px] font-paperBlack text-point">TripRooty</Text>
            </View>
          </View>

          {/* 메인 (폼) — flex-1로 가운데 잡고, 간격은 고정값 유지 */}
          <View className="flex-1 justify-center">
            {/* 닉네임 */}
            <View className="gap-2">
              <Text className="text-[13px] font-paper text-foreground">닉네임</Text>
              <Input
                icon={User}
                value={nickname}
                onChangeText={setNickname}
                placeholder="닉네임을 입력하세요"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                error={nicknameError}
                secureHelperSpace
              />
            </View>

            {/* <View className="h-4" /> */}

            {/* 이메일 */}
            <View className="gap-2">
              <Text className="text-[13px] font-paper text-foreground">이메일</Text>
              <Input 
                icon={Mail}
                ref={emailRef}
                value={email}
                onChangeText={setEmail}
                placeholder="이메일을 입력하세요"
                keyboardType="email-address"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => pwRef.current?.focus()}
                error={emailError}
                secureHelperSpace
              />
            </View>

            {/* <View className="h-4" /> */}

            {/* 비밀번호 */}
            <View className="gap-2">
              <Text className="text-[13px] font-paper text-foreground">비밀번호</Text>
              <Input
                icon={LockKeyhole}
                mode="password"
                ref={pwRef}
                value={pw}
                onChangeText={setPw}
                placeholder="비밀번호"
                returnKeyType="next"
                autoComplete="password"
                onSubmitEditing={() => pw2Ref.current?.focus()}
                secureHelperSpace
                />
            </View>

            {/* <View className="h-4" /> */}

            {/* 비밀번호 확인 */}
            <View className="gap-2">
              <Text className="text-[13px] font-paper text-foreground">비밀번호 확인</Text>
              <Input
                icon={LockKeyhole}
                mode="password"
                ref={pw2Ref}
                value={pw2}
                onChangeText={setPw2}
                placeholder="비밀번호 확인"
                returnKeyType="done"
                autoComplete="password"
                error={isPasswordEqual}
                secureHelperSpace
              />
            </View>
          </View>

          {/* 푸터(버튼) — flex 끝으로 보내고 안전영역 여백 유지 */}
          <View className="pt-6" style={{ paddingBottom: insets.bottom + 16 }}>
            <View className="gap-4">
              <Button 
                title="회원가입"
                onPress={async () => {
                  setEmailError("");
                  setNicknameError("");

                  if (isPasswordEqual) return;

                  try {
                    await signup(nickname, email, pw);
                    await signIn(email, pw);
                    router.replace('/(tab)/home')
                  } catch (e) {
                    const error = e as BizError;
                    if(error.code === "USER-004"){
                      setEmailError(error.message);
                      setNicknameError("");
                      return;
                    }
                    if(error.code === "USER-007"){
                      setNicknameError(error.message);
                      setEmailError("");
                      return;
                    }
                    setEmailError(error.message || "회원가입에 실패했습니다.");
                  }
                }}
                disabled={!canSubmit}
              />
              <GoogleButton mode="signup" />
            </View>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
