import Input from "@/components/ui/Input";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Mail, LockKeyhole, User, MessageSquare } from "lucide-react-native";
import Button from "@/components/ui/Button";

export default function InputTest(){
  return(
    <SafeAreaView className="bg-white h-screen">
      {/* <ScrollView className="flex overflow-auto"> */}
        <View className="flex flex-1 gap-2 px-2">

          <Text className="text-[16px] font-paperMedium">일반 인풋</Text>

          {/* // 1) 일반 텍스트 + 아이콘 */}
          <Input
            mode="text"
            icon={Mail}
            placeholder="이메일을 입력하세요"
            keyboardType="email-address"
          />

          {/* // 2) 비밀번호 + 눈아이콘 */}
          <Input
            mode="password"
            icon={LockKeyhole}
            placeholder="비밀번호"
          />

          {/* // 3) 비활성화 */}
          <Input
            mode="text"
            icon={User}
            placeholder="닉네임"
            disabled
          />

          {/* // 4) 우측 커스텀 버튼(예: 인증번호 확인) */}
          <Input
            mode="text"
            icon={User}
            placeholder="인증번호"
            rightElement={
              <Button 
                title="확인"
                size="xs" // 반드시 xs로 생성
              />
            }
          />

          {/* // 5) 외부에서 secure 강제(예: 항상 숨김) */}
          <Input
            mode="password"
            icon={LockKeyhole}
            placeholder="비밀번호(항상 숨김)"
            secureTextEntry
            showToggleEye={false}
          />

          {/* // 멀티라인 메모 */}
          <Input
            icon={MessageSquare}
            multiline
            autoGrow
            maxHeight={500}
            placeholder="메모를 입력하세요"
          />


          {/* // 에러 상태(문구 자동) */}
          <Input
            mode="text"
            icon={Mail}
            placeholder="이메일"
            error // true만 넘기면 기본 문구 노출
          />

          {/* // 에러 상태(사용자 문구) */}
          <Input
            mode="text"
            icon={Mail}
            placeholder="이메일"
            error="유효한 이메일 형식이 아닙니다."
          />

          {/* // 비밀번호 + 에러 + 헬퍼(에러가 우선) */}
          <Input
            mode="password"
            icon={LockKeyhole}
            placeholder="비밀번호"
            error="8~20자, 숫자/문자 조합"
            helperText="영문/숫자 포함"
          />


        </View>
      {/* </ScrollView> */}
    </SafeAreaView>
  )
}