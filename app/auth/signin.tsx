// src/pages/auth/login/page.tsx (예시 경로)
import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
// import { MaterialIcons, Ionicons, AntDesign } from "@expo/vector-icons"; // 아이콘


export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [secure, setSecure] = useState(true);

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* 상단 그라디언트 */}
      <LinearGradient
        colors={["#EAF2FF", "#FFFFFF"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 220 }}
      />

      <View className="h-20" />

      <View className="flex-1 px-6" style={{ paddingBottom: insets.bottom + 16 }}>
        {/* 로고 */}
        <View className="items-center mt-6">
          <Text className="text-[40px] leading-[52px] font-paperBlack text-point">TripRooty</Text>
        </View>

        {/* 여백(상단 로고와 폼 사이) */}
        <View className="h-20" />

        {/* 이메일 */}
        <View className="gap-2">
          <Text className="text-[13px] font-paper text-foreground">이메일</Text>
          <View className="h-12 rounded-lg border border-[#DADDE8] flex-row items-center px-3">
            {/* <MaterialIcons name="mail-outline" size={20} color="#6B7280" /> */}
            <TextInput
              className="flex-1 ml-2 font-paper text-[16px] text-foreground"
              value={email}
              onChangeText={setEmail}
              placeholder="이메일을 입력하세요"
              placeholderTextColor="#A3A7B3"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        </View>

        {/* 간격 */}
        <View className="h-4" />

        {/* 비밀번호 */}
        <View className="gap-2">
          <Text className="text-[13px] font-paper text-foreground">비밀번호</Text>
          <View className="h-12 rounded-lg border border-[#DADDE8] flex-row items-center px-3">
            {/* <Ionicons name="lock-closed-outline" size={20} color="#6B7280" /> */}
            <TextInput
              className="flex-1 ml-2 font-paper text-[16px] text-foreground"
              value={pw}
              onChangeText={setPw}
              placeholder="비밀번호를 입력하세요"
              placeholderTextColor="#A3A7B3"
              secureTextEntry={secure}
              autoCapitalize="none"
            />
            <Pressable hitSlop={8} onPress={() => setSecure((v) => !v)}>
              {/* <Ionicons name={secure ? "eye-off-outline" : "eye-outline"} size={20} color="#6B7280" /> */}
            </Pressable>
          </View>
        </View>

        {/* 버튼 영역 */}
        <View className="mt-6 gap-4 justify-">
          {/* 로그인 버튼 */}
          <Pressable
            className="h-12 rounded-2xl items-center justify-center bg-point shadow"
            onPress={() => {
              // TODO: 로그인 액션
            }}
          >
            <Text className="text-white text-[16px] font-paperSemiBold">로그인</Text>
          </Pressable>

          {/* Google로 로그인 */}
          <Pressable
            className="h-12 rounded-2xl items-center justify-center border border-point bg-white"
            onPress={() => {
              // TODO: 구글 로그인
            }}
          >
            <View className="flex-row items-center gap-2">
              {/* <AntDesign name="google" size={18} color="#000" /> */}
              <Text className="text-[16px] font-paperSemiBold">Google로 로그인</Text>
            </View>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
