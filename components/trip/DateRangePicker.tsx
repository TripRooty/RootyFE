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

// ✅ 로컬 기준 “자정”으로 정규화
function normalizeLocal(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// ✅ 로컬 기준 YYYY-MM-DD
function toYMDLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// ✅ 로컬 기준 YYYY-MM-DD → Date(자정)
function fromYMDLocal(ymd: string) {
  const [y, m, d] = ymd.split("-").map((n) => parseInt(n, 10));
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export default function DateRangePicker({
  start,
  end,
  onChange,
  className = "",
}: Props) {
  const [open, setOpen] = useState<null | "start" | "end">(null);
  const [temp, setTemp] = useState<Date>(
    useMemo(() => normalizeLocal(start ?? new Date()), [start])
  );

  const openStart = () => {
    setTemp(normalizeLocal(start ?? new Date()));
    setOpen("start");
  };

  const openEnd = () => {
    setTemp(normalizeLocal(end ?? start ?? new Date()));
    setOpen("end");
  };

  const insets = useSafeAreaInsets();
  const lift = Platform.OS !== "web" ? insets.bottom : 0;

  const confirm = () => {
    if (!open) return;
    const t = normalizeLocal(temp);

    if (open === "start") {
      const newStart = t;
      const newEnd =
        end && normalizeLocal(end) < newStart ? newStart : (end ?? null);
      onChange(newStart, newEnd);
    } else {
      const newEnd = t;
      const sNorm = start ? normalizeLocal(start) : null;
      const newStart = sNorm && newEnd < sNorm ? newEnd : (start ?? null);
      onChange(newStart, newEnd);
    }
    setOpen(null);
  };
  

  const cancel = () => setOpen(null);

  // 📌 모든 포맷/제약/하이라이트는 로컬 YMD로 통일
  const selectedYMD = toYMDLocal(normalizeLocal(temp));
  const startYMD = start ? toYMDLocal(normalizeLocal(start)) : undefined;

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
        <Text className="mb-0.5 text-[12px] font-paper text-rooty-600">
          마지막 날
        </Text>
        <Text
          className={`text-[14px] font-paper ${end ? "text-black" : "text-rooty-300"}`}
        >
          {end ? fmt(end) : "여행 날짜를 선택하세요."}
        </Text>
      </Pressable>

      {open && (
        <Modal visible animationType="fade" transparent onRequestClose={cancel}>
          <View className="flex-1 bg-black/30">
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
                <DateTimePicker
                  value={normalizeLocal(temp)}
                  mode="date"
                  display="calendar"
                  onChange={(_, d) => d && setTemp(normalizeLocal(d))}
                  minimumDate={
                    open === "end" && start ? normalizeLocal(start) : undefined
                  }
                />
              ) : (
                <Calendar
                  onDayPress={(day) => {
                    setTemp(normalizeLocal(fromYMDLocal(day.dateString)));
                  }}
                  initialDate={
                    (open === "start" ? start : end)
                      ? toYMDLocal(
                          normalizeLocal(
                            open === "start" ? (start as Date) : (end as Date)
                          )
                        )
                      : selectedYMD
                  }
                  minDate={open === "end" && start ? startYMD : undefined}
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
                    [selectedYMD]: { selected: true, disableTouchEvent: true },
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
