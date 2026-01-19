import React, { useRef, useState, useEffect } from "react";
import { View, Text, TextInput, Platform, useWindowDimensions, Keyboard } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Mail, LockKeyhole, RectangleEllipsis } from "lucide-react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { router } from "expo-router";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Header from "@/app/Header";
import { emailSend, emailVerify, resetPassword } from "@/services/api/auth";
import { BizError } from "@/services/api/dto";
import { useToast } from "@/providers/ToastProvider";

export default function resetPasswordScreen() {
  const { showToast } = useToast();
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

  // const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [code, setCode] = useState("");
  const [valid, setValid] = useState(false);
  const [send, setSend] = useState(false);
  const [remaining, setRemaining] = useState(0);

  const codeRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const pwRef = useRef<TextInput>(null);
  const pw2Ref = useRef<TextInput>(null);

  const [emailError, setEmailError] = useState("");
  const [codeError, setCodeError] = useState("");
  const [pwError, setPwError] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);

  const canChange = (pw !== "") && (pw === pw2) && valid;

  useEffect(() => {
    if (!send || valid || remaining <= 0) return;
    const timer = setInterval(() => setRemaining(prev => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(timer);
  }, [send, valid, remaining]);

  const formatRemaining = () => {
    const m = Math.floor(remaining / 60).toString().padStart(2, "0");
    const s = (remaining % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <>
      {/* 배경 그라디언트 고정 */}
      <Header
        variant="title" //헤더 타입
        title="비밀번호 초기화"
        titleTone="brand" //제목 색상
        showBack={false}
        right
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
        className="h-screen bg-white"
        >
        {/* ★ 내부는 flex 레이아웃: 헤더 / 메인(폼, flex-1) / 푸터 */}
        <View style={{ height: viewport }} className="px-4 bg-white">

          {/* 메인 (폼) — flex-1로 가운데 잡고, 간격은 고정값 유지 */}
          <View className="flex-1 justify-center">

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
                disabled={send}
                secureHelperSpace
                rightElement={
                  <Button
                    size="xs"
                    title={send ? "전송 완료" : emailLoading ? "전송 중..." : "전송"}
                    color={send ? "success" : "point"}
                    onPress={async () => {
                      if (send) return;
                      try {
                        setEmailLoading(true);
                        setEmailError("");
                        const success = await emailSend(email);
                        if(success) {
                          setEmailLoading(false);
                          setCode("");
                          setValid(false);
                          setSend(true);
                          setRemaining(300);
                          codeRef.current?.focus();
                        }
                      } catch (e: any) {
                        const error = e as BizError;
                        setEmailError(error.message);
                        setEmailLoading(false);
                        // console.error("인증번호 전송 실패", error.message);
                      }
                    }}
                    disabled={email==="" || send}
                    />
                }
                />
            </View>

            <View className="h-2" />

            {/* 인증번호 */}
            <View className="gap-2">
              <View className="flex-row gap-2">
                <Text className="text-[13px] font-paper text-foreground">인증번호 확인</Text>
                {send && !valid && remaining > 0 ? (
                  <Text className="text-red-500 font-paper text-[12px]">{formatRemaining()}</Text>
                ) : null}
              </View>
              <View className="flex flex-row w-full gap-2">
                <Input
                  ref={codeRef}
                  icon={RectangleEllipsis}
                  value={code}
                  onChangeText={setCode}
                  placeholder="인증번호를 입력하세요"
                  autoCorrect={false}
                  returnKeyType="next"
                  disabled={!send || valid}
                  error={codeError}
                  secureHelperSpace
                  rightElement={
                    <Button
                    size="xs"
                    title="확인"
                    color={valid ? "success" : "point"}
                    onPress={ async () => {
                      try {
                        const verified = await emailVerify(email, code);
                        if (verified) {
                          setValid(true);
                          setRemaining(0);
                          pwRef.current?.focus();
                        } else {
                          setValid(false);
                        }
                      } catch (e: any) {
                        const error = e as BizError;
                        setCodeError(error.message)
                        // console.error("인증번호 확인 실패", error);
                        setValid(false);
                      }
                    }}
                    disabled={!send || code === ""}
                    />
                  }
                  />

              </View>
              
            </View>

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
                disabled={!valid}
                secureHelperSpace
                error={pwError}
                />
            </View>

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
                disabled={!valid}
                secureHelperSpace
                />
            </View>
          </View>

          {/* 푸터(버튼) — flex 끝으로 보내고 안전영역 여백 유지 */}
          <View className="pt-6" style={{ paddingBottom: insets.bottom + 50 }}>
            <View className="pb-6">
              <Button 
                title="비밀번호 변경"
                onPress={async () => {
                  try {
                    await resetPassword(email, pw);
                    showToast({ message: "비밀번호 변경 완료", type: "success" });
                    router.replace("/");
                  } catch (e: any) {
                    const error = e as BizError;
                    setPwError(error.message)
                    // console.error("비밀번호 변경 실패", error);
                  }
                }}
                disabled={!canChange}
                />
            </View>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </>
  );
}
