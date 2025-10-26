import Button from "@/components/ui/Button";
import { ScrollView, Text, View } from "react-native";
import { Save, ArrowRight } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ButtonTest(){
  return(
    <SafeAreaView className="bg-white">
      <ScrollView className="overflow-auto">
        <View className="gap-2 px-2">

          <Text className="text-[16px] font-paperMedium">일반 버튼</Text>
          {/* color="point" */}
          <Button title="확인" /> 

          {/* 텍스트 스타일 커스텀 */}
          <Text className="text-[16px] font-paperMedium">텍스트 스타일 커스텀</Text>
          <Button title="다음" textClassName="font-paperBold text-[18px]" />

          {/* 색 템플릿 */}
          <Text className="text-[16px] font-paperMedium">색 템플릿</Text>
          <Button title="삭제" color="danger" />
          <Button title="성공" color="success" />
          <Button title="테스트" color="neutral" />

          {/* 버튼 변형 */}
          <Text className="text-[16px] font-paperMedium">버튼 변형</Text>
          <Button title="확인" color="point" variant="outline" />
          <Button title="삭제" color="danger" variant="outline" />
          <Button title="성공" color="success" variant="outline" />
          <Button title="삭제" color="neutral" variant="outline" />

          {/* 버튼 크기 */}
          <Text className="text-[16px] font-paperMedium">버튼 크기</Text>
          <Button title="확인" color="point" size="sm" />
          <Button title="삭제" color="danger" size="sm" />
          <Button title="성공" color="success" size="sm" />
          <Button title="삭제" color="neutral" size="sm" />

          {/* 4) 아이콘 */}
          <Text className="text-[16px] font-paperMedium">아이콘 추가</Text>
          <Button title="저장" leftIcon={<Save size={18} color="#fff" />} />
          <Button title="진행" variant="ghost" color="point" rightIcon={<ArrowRight size={18} color="#2563EB" />} />

          {/* 5) Link 내비게이션 (expo-router) */}
          <Text className="text-[16px] font-paperMedium">네비게이션</Text>
          <Button title="홈으로" href="/(tab)/home" />
          <Button title="로그인으로" href="/auth/signin" replace variant="outline" />

          {/* 6) 비활성화(링크도 막힘) */}
          <Text className="text-[16px] font-paperMedium">비활성화</Text>
          <Button title="전송" href="/(test)/test" disabled />
          <Button title="삭제" color="danger" disabled/>
          <Button title="성공" color="success" disabled/>
          <Button title="테스트" color="neutral" disabled/>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}