import React from 'react';
import { ActivityItem } from '../../types';

interface ActivityLogProps {
  activity: ActivityItem[];
}

export function ActivityLog({ activity }: ActivityLogProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Activity</p>
          <h3>Recent Actions</h3>
        </div>
      </div>

      <div className="activity-list">
        {activity.length === 0 ? <p className="panel-meta">No changes yet.</p> : null}
        {activity.map((item) => (
          <div key={item.id} className="activity-item">
            <strong>{item.timestamp}</strong>
            <span>{item.message}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
