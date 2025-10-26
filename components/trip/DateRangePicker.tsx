// components/trip/DateRangePicker.tsx
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  Text,
  View,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Calendar } from "react-native-calendars";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  start?: Date | null;
  end?: Date | null;
  onChange: (s: Date | null, e: Date | null) => void;
  className?: string;
};

function fmt(d?: Date | null) {
  if (!d) return "";
  return d.toLocaleDateString("ko-KR");
}

export default function DateRangePicker({
  start,
  end,
  onChange,
  className = "",
}: Props) {
  const [open, setOpen] = useState<null | "start" | "end">(null);
  const [temp, setTemp] = useState<Date>(
    useMemo(() => start ?? new Date(), [start])
  );

  const openStart = () => {
    setTemp(start ?? new Date());
    setOpen("start");
  };

  const openEnd = () => {
    setTemp(end ?? start ?? new Date());
    setOpen("end");
  };

  const insets = useSafeAreaInsets();
  const lift = Platform.OS !== "web" ? insets.bottom : 0;

  const confirm = () => {
    if (!open) return;
    if (open === "start") {
      const newStart = temp;
      const newEnd = end && end < newStart ? newStart : (end ?? null);
      onChange(newStart, newEnd);
    } else {
      const newEnd = temp;
      const newStart = start && newEnd < start ? newEnd : (start ?? null);
      onChange(newStart, newEnd);
    }
    setOpen(null);
  };

  const cancel = () => setOpen(null);

  // web용 최소 날짜 제약(종료 선택 시 시작일 이후만)
  const webMinDateISO =
    open === "end" && start ? start.toISOString().slice(0, 10) : undefined;

  return (
    <View className={["flex-row gap-2", className].join(" ")}>
      {/* 첫날 */}
      <Pressable
        onPress={openStart}
        className="flex-1 rounded-xl border border-rooty-300 bg-white px-3 py-2"
      >
        <Text className="mb-0.5 text-[12px] font-paper text-rooty-600">
          첫 번째 날
        </Text>
        <Text
          className={`text-[14px] font-paper ${start ? "text-black" : "text-rooty-300"}`}
        >
          {start ? fmt(start) : "여행 날짜를 선택하세요."}
        </Text>
      </Pressable>

      {/* 마지막 날 */}
      <Pressable
        onPress={openEnd}
        className="flex-1 rounded-xl border border-rooty-300 bg-white px-3 py-2"
      >
        <Text className="mb-0.5 text-[12px]font-paper text-rooty-600">
          마지막 날
        </Text>
        <Text
          className={`text-[14px] font-paper ${end ? "text-black" : "text-rooty-300"}`}
        >
          {end ? fmt(end) : "여행 날짜를 선택하세요."}
        </Text>
      </Pressable>

      {/* 공용 모달 (iOS/Android/web) */}
      {open && (
        <Modal visible animationType="fade" transparent onRequestClose={cancel}>
          <View className="flex-1 bg-black/30">
            {/* 바깥 딤 탭하면 닫힘 (원치 않으면 이 블록 제거) */}
            <TouchableWithoutFeedback onPress={cancel}>
              <View style={{ position: "absolute", inset: 0 }} />
            </TouchableWithoutFeedback>
            <View
              className="mt-auto rounded-t-3xl bg-white p-4"
              style={{ paddingBottom: lift }}
            >
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="text-lg font-semibold text-rooty-900">
                  {open === "start" ? "첫 번째 날 선택" : "마지막 날 선택"}
                </Text>
                <View className="flex-row gap-3">
                  <TouchableOpacity onPress={cancel}>
                    <Text className="text-[15px] text-rooty-600">취소</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={confirm}>
                    <Text className="text-[15px] font-semibold text-point">
                      확인
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {Platform.OS === "android" ? (
                // ✅ Android: 네이티브 calendar
                <DateTimePicker
                  value={temp}
                  mode="date"
                  display="calendar"
                  onChange={(_, d) => d && setTemp(d)}
                  minimumDate={open === "end" && start ? start : undefined}
                />
              ) : (
                // ✅ iOS & Web: react-native-calendars
                <Calendar
                  onDayPress={(day) => {
                    const picked = new Date(day.dateString + "T00:00:00");
                    setTemp(picked);
                  }}
                  initialDate={
                    (open === "start" ? start : end)
                      ? fmtISO(open === "start" ? start! : end!)
                      : fmtISO(temp)
                  }
                  minDate={open === "end" && start ? fmtISO(start) : undefined}
                  style={{ borderRadius: 12 }}
                  theme={{
                    textSectionTitleColor: "#94a3b8",
                    selectedDayBackgroundColor: "#2563eb",
                    todayTextColor: "#2563eb",
                    dayTextColor: "#0f172a",
                    textDisabledColor: "#cbd5e1",
                    monthTextColor: "#0f172a",
                    arrowColor: "#2563eb",
                  }}
                  markedDates={{
                    [fmtISO(temp)]: { selected: true, disableTouchEvent: true },
                  }}
                />
              )}
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

// 헬퍼: Date -> "YYYY-MM-DD"
function fmtISO(d: Date) {
  return d.toISOString().slice(0, 10);
}
