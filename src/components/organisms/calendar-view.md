# Calendar View System

## Tổng quan

Hệ thống Calendar View được xây dựng theo nguyên lý Atomic Design với cấu trúc component tái sử dụng và responsive design hoàn chỉnh.

## Cấu trúc Components

### Atoms (Nguyên tử)
- `CalendarViewToggle`: Toggle giữa 3 chế độ xem (day/week/month)
- `CalendarNavigation`: Điều hướng qua lại giữa các ngày/tuần/tháng
- `CalendarTaskDot`: Hiển thị indicator cho tasks theo priority

### Molecules (Phân tử)
- `CalendarDayView`: Hiển thị tasks theo giờ trong ngày
- `CalendarWeekView`: Hiển thị 7 ngày trong tuần với task preview
- `CalendarMonthView`: Hiển thị toàn bộ tháng với task indicators
- `CalendarTaskSidebar`: Sidebar hiển thị chi tiết tasks của ngày được chọn

### Organisms (Sinh vật)
- `CalendarView`: Component chính kết hợp tất cả các components

## Features

### 3 Chế độ Xem
1. **Day View**: Hiển thị tasks theo timeline 24h
2. **Week View**: Hiển thị 7 ngày với task summary
3. **Month View**: Hiển thị toàn bộ tháng với task indicators

### Responsive Design
- **Mobile**: Sidebar dạng overlay, navigation stack vertical
- **Tablet**: Sidebar slide-in, optimized touch interactions
- **Desktop**: Sidebar cố định, full feature set

### Task Integration
- Hiển thị tasks dựa trên `startTime`, `deadline`, hoặc `createdAt`
- Group tasks theo status và priority
- Click vào ngày để xem chi tiết tasks
- Cập nhật status tasks trực tiếp từ calendar

## Usage

```tsx
import { CalendarView } from '@/components/organisms/calendar-view';
import { useCalendarTasks } from '@/features/hooks/use-calendar-tasks';

const MyCalendar = () => {
  const { tasks, updateTaskStatus } = useCalendarTasks();
  
  return (
    <CalendarView
      tasks={tasks}
      onTaskEdit={handleTaskEdit}
      onTaskStatusChange={updateTaskStatus}
      onCreateTask={handleCreateTask}
    />
  );
};
```

## Customization

### Styling
Tất cả components sử dụng Tailwind CSS với dark theme mặc định. Có thể customize qua className prop.

### Task Filtering
Sử dụng `useCalendarTasks` hook với query parameters để filter tasks:

```tsx
const { tasks } = useCalendarTasks({
  initialQuery: {
    status: ['PENDING', 'IN_PROGRESS'],
    priority: ['HIGH', 'URGENT']
  }
});
```

## Performance

- Sử dụng React.memo và useCallback để optimize re-renders
- Lazy loading cho task data
- Efficient date calculations với date-fns
- Virtual scrolling cho day view (có thể thêm trong tương lai)

## Accessibility

- Keyboard navigation support
- ARIA labels cho screen readers
- Focus management trong modals
- High contrast colors cho task priorities
