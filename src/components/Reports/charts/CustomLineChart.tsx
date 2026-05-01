'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

interface Props {
  data: unknown[];
  dataKey: string;
}

const CustomLineChart: React.FC<Props> = ({ data, dataKey }) => {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={data}>
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey={dataKey} stroke="#3b82f6" />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default CustomLineChart;