import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: number; isPositive: boolean };
  color?: 'blue' | 'green' | 'amber' | 'orange' | 'red' | 'purple';
  subtitle?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  color = 'blue',
  subtitle,
}) => {
  // map 'orange' to 'amber' CSS class
  const colorClass = color === 'orange' ? 'amber' : (color ?? 'blue');
  const trendDir = trend ? (trend.isPositive ? 'up' : 'down') : 'flat';

  return (
    <div className={`saas-stat-card ${colorClass} fade-in-up`}>
      <div className="saas-stat-icon">
        <Icon size={22} />
      </div>
      <div className="saas-stat-label">{title}</div>
      <div className="saas-stat-value">{value}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        {trend && (
          <span className={`saas-stat-trend ${trendDir}`}>
            {trend.isPositive
              ? <TrendingUp size={11} />
              : <TrendingDown size={11} />}
            {trend.isPositive ? '+' : ''}{trend.value}%
          </span>
        )}
        {subtitle && (
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            {subtitle}
          </span>
        )}
        {!trend && !subtitle && (
          <span className="saas-stat-trend flat">
            <Minus size={11} /> vs last week
          </span>
        )}
      </div>
    </div>
  );
};

export default StatCard;