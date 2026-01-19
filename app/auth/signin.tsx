import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  Platform,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Mail, LockKeyhole } from "lucide-react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Link, router } from "expo-router";
import Button from "@/components/ui/Button";
import GoogleButton from "@/components/ui/GoogleButton";
import Input from "@/components/ui/Input";
import { BizError } from "@/services/api/dto";
import { useAuth } from "@/providers/AuthProvider";

export default function SigninScreen() {
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const { signIn } = useAuth();

  const isWeb = Platform.OS === "web";

  // iOS/Android는 안전영역 제외한 화면 높이로, 웹은 window 높이를 그대로 사용
  const screenH = useMemo(() => {
    if (isWeb) return winH;
    // 네이티브에선 SafeArea 빼고 실제 컨텐트 높이 사용
    return Math.max(0, winH - insets.top - insets.bottom);
  }, [isWeb, winH, insets.top, insets.bottom]);

  // 웹에선 ScrollView, 네이티브에선 KeyboardAwareScrollView
  const ScrollContainer: any = isWeb ? View : KeyboardAwareScrollView;

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* 상단 그라디언트 */}
      <LinearGradient
        colors={["#EAF2FF", "#FFFFFF"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 220 }}
      />

      <ScrollContainer
        // 공통
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          minHeight: screenH,           // 폼을 세로 가운데 정렬 가능한 기준 높이
          justifyContent: "space-between",
        }}
        // 네이티브에서 키보드 인터랙션 개선
        {...(!isWeb && {
          // react-native-keyboard-controller 전용 옵션들
          // iOS/Android 모두 자연스러운 스크롤/축소
          keyboardDismissMode: "interactive",
          // 필요 시: extraScrollHeight, enableOnAndroid 등도 사용 가능
        })}
        // 웹 전용: className 쓰고 싶다면 여기에 (선택)
        className={isWeb ? "w-full" : undefined}
      >
        {/* 전체 레이아웃: 상단(로고) / 중앙(폼) / 하단(버튼) */}
        <View className="px-4" style={{ minHeight: screenH }}>
          {/* 상단 로고 */}
          <View style={{ paddingTop: 24 }}>
            <View className="items-center mt-6">
              <Text className="text-[40px] leading-[52px] font-paperBlack text-point">
                TripRooty
              </Text>
            </View>
          </View>

          {/* 중앙 폼 */}
          <View className="flex-1 justify-center">
            {/* 이메일 */}
            <View className="gap-2">
              <Text className="text-[13px] font-paper text-foreground">이메일</Text>
              <Input
                icon={Mail}
                value={email}
                onChangeText={setEmail}
                placeholder="이메일을 입력하세요"
                placeholderTextColor="#A3A7B3"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                error={emailError}
                secureHelperSpace
              />
            </View>

            {/* 간격 */}
            <View className="h-4" />

            {/* 비밀번호 */}
            <View className="gap-2">
              <Text className="text-[13px] font-paper text-foreground">비밀번호</Text>
              <Input
                icon={LockKeyhole}
                mode="password"
                value={password}
                onChangeText={setPassword}
                placeholder="비밀번호를 입력하세요"
                placeholderTextColor="#A3A7B3"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                error={passwordError}
                secureHelperSpace
              />
            </View>

            <Link href="/auth/reset-password" asChild>
              <Pressable className="gap-2 pt-3 items-end">
                <Text className="text-[14px] font-paper text-foreground">
                  비밀번호를 잊으셨나요?
                </Text>
              </Pressable>
            </Link>
          </View>

          {/* 하단 버튼 영역 */}
          <View style={{ paddingBottom: insets.bottom + 16 }}>
            <View className="gap-4">
              <Button
                title="로그인"
                onPress={async () => {
                  setEmailError("");
                  setPasswordError("");

                  try {
                    await signIn(email, password);
                    router.replace("/(tab)/home");
                  } catch (e) {
                    const error = e as BizError;
                    if (error.code === "USER-001") {
                      setEmailError(error.message);
                      setPasswordError("");
                      return;
                    }
                    if (error.code === "USER-005") {
                      setPasswordError(error.message);
                      setEmailError("");
                      return;
                    }
                    setPasswordError(error.message || "로그인에 실패했습니다.");
                  }
                }}
              />

              <GoogleButton
                mode="signin"
                onPress={() => {
                  // TODO: 구글 로그인
                }}
              />
            </View>
          </View>
        </View>
      </ScrollContainer>
    </SafeAreaView>
  );
}
