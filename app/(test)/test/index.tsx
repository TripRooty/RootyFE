import Button from "@/components/ui/Button";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


export default function TestPage(){
  return (
    <SafeAreaView className="bg-white h-screen">
      <ScrollView className="flex overflow-auto">
        <View className="gap-2 px-2">
          <Button title="버튼 테스트" href={"/(test)/test/ButtonTest"}/>
          <Button title="인풋 테스트" href={"/(test)/test/InputTest"}/>
          <Button title="토스트 테스트" href={"/(test)/test/ToastTest"}/>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}