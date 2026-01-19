import Button from "@/components/ui/Button";
import { useToast } from "@/providers/ToastProvider";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ToastTest(){
  const { showToast } = useToast();
  return (
    <SafeAreaView className="bg-white h-screen">
      {/* <ScrollView className="flex overflow-auto"> */}
        <View className="flex flex-1 gap-2 px-2">
          <Button title="일반 토스트 상단" onPress={() => showToast({message: "일반 토스트 상단", position: "top"})}/>
          <Button title="일반 토스트 하단" onPress={() => showToast({message: "일반 토스트 하단", position: "bottom"})}/>
          <Button title="성공 토스트" onPress={() => showToast({message: "성공 토스트", type: "success", position: "bottom"})}/>
          <Button title="실패 토스트" onPress={() => showToast({message: "실패 토스트", type: "error", position: "bottom"})}/>
        </View>
    </SafeAreaView>
  )
  
}