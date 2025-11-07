import { Line } from '@ant-design/plots';
import React from 'react';

interface IProps {
  stats: any;
}

export function PerformerMonthlyStatsChart({ stats }: IProps) {
  const config = {
    data: stats,
    xField: 'label',
    yField: 'value',
    pointStyle: {
      with: 100
    },
    point: {
      size: 2,
      shape: 'circle',
      style: {
        fill: 'white',
        stroke: '#5B8FF9',
        lineWidth: 2
      }
    },
    yAxis: {
      label: {
        formatter: (v) => `${v}`.replace(/\d{1,3}(?=(\d{3})+$)/g, (s) => `${s},`)
      }
    },
    seriesField: 'type',
    // eslint-disable-next-line no-nested-ternary
    color: ({ type }) => {
      switch (type) {
        case 'Total Tips': return '#5468ff';
        case 'Total Streaming Time': return '#B2A4FF';
        case 'Total Earnings': return '#5ad8a6';
        case 'New Products': return '#B2A4FF';
        case 'New Videos': return '#86A3B8';
        case 'New Photos': return '#46C2CB';
        default: return '#000';
      }
    },
    lineStyle: ({ type }) => {
      if (type === 'Total Lost Subscriptions') {
        return {
          lineDash: [4, 4],
          opacity: 0.5
        };
      }

      return {
        opacity: 1
      };
    }
  };

  return <Line {...config} style={{ height: '250px', padding: '10px' }} />;
}
