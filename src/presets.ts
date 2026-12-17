import type { WidgetConfig } from './widget.js';
import { widget } from './widget-builder.js';

// One base builder, two charts made from it.
const courseChart = widget('chart').size(2).refreshEvery(300);

export function studentDashboard(courseId: string): WidgetConfig[] {
  return [
    widget('progress').title('My progress').filter('course', courseId).at(1, 1).build(),
    widget('streak').at(3, 1).build(),
    courseChart.title('Minutes per week').filter('metric', 'minutes').filter('course', courseId).at(1, 2).build(),
    courseChart.title('Exercises done').filter('course', courseId).at(3, 2).build(),
  ];
}
