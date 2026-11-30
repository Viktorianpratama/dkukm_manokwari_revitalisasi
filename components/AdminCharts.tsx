"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { DISTRIK_LIST, JENIS_USAHA_LIST } from "@/lib/constants";
import type { Umkm } from "@/lib/types";
import { useLiteMode } from "@/components/Providers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const COLORS = ["#0E7490", "#15803D", "#F59E0B", "#06B6D4", "#64748B", "#DC2626"];

export function AdminCharts({ umkmList }: { umkmList: Umkm[] }) {
  const { liteMode } = useLiteMode();

  const distrikData = DISTRIK_LIST.map((d) => ({
    name: d.replace("Manokwari ", "Mkw "),
    fullName: d,
    jumlah: umkmList.filter((u) => u.distrik === d).length,
  }));

  const jenisData = JENIS_USAHA_LIST.map((j) => ({
    name: j,
    value: umkmList.filter((u) => u.jenis_usaha === j).length,
  })).filter((item) => item.value > 0);

  if (liteMode) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>UMKM per Distrik (Mode Ringan)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {distrikData.map((d) => (
              <div
                key={d.fullName}
                className="flex items-center justify-between border-b border-slate-100 pb-1.5"
              >
                <span>{d.fullName}</span>
                <span className="font-bold text-cyan-800">{d.jumlah}</span>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>UMKM per Jenis Usaha (Mode Ringan)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {jenisData.length === 0 ? (
              <p className="text-slate-500">Belum ada data UMKM.</p>
            ) : (
              jenisData.map((j) => (
                <div
                  key={j.name}
                  className="flex items-center justify-between border-b border-slate-100 pb-1.5"
                >
                  <span>{j.name}</span>
                  <span className="font-bold text-green-700">{j.value}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Sebaran UMKM per Distrik</CardTitle>
        </CardHeader>
        <CardContent className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={distrikData} margin={{ top: 10, right: 16, left: -12, bottom: 32 }}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#334155" }}
                angle={-25}
                textAnchor="end"
                interval={0}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#334155" }} />
              <Tooltip />
              <Bar dataKey="jumlah" name="Jumlah UMKM" fill="#0E7490" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Komposisi Jenis Usaha UMKM</CardTitle>
        </CardHeader>
        <CardContent className="h-[320px]">
          {jenisData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-500">
              Belum ada data UMKM untuk ditampilkan.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={jenisData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={95}
                  label
                >
                  {jenisData.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
