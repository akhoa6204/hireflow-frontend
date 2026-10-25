# HireFlow UI

Các component dùng React, HTML và Tailwind CSS. Import từ `src/components/ui/index.ts`. Khi chỉnh giao diện, sửa utility classes trực tiếp trong `className`. Token dùng chung và keyframe nằm trong `src/style.css`.

## Danh mục

| Nhóm | Component |
| --- | --- |
| Nhập liệu | `Button`, `ButtonGroup`, `IconButton`, `Fab`, `ToggleButton`, `Input`, `Field` / `TextField`, `Textarea`, `TextareaAutosize`, `NumberField`, `Checkbox`, `Radio`, `RadioGroup`, `Select`, `Slider`, `Switch`, `Rating`, `Autocomplete`, `TransferList` |
| Hiển thị | `Avatar`, `Badge`, `Chip`, `Divider`, `Icon`, `List`, `ListItem`, `Typography`, `Tooltip`, `TableContainer`, `Table`, `TableHead`, `TableBody`, `TableRow`, `TableCell`, `DataTable` |
| Phản hồi | `Alert`, `Toast`, `Snackbar`, `Backdrop`, `Dialog`, `Progress` / `LinearProgress`, `CircularProgress`, `Skeleton` |
| Bố cục | `Box`, `Container`, `Grid`, `Stack`, `ImageList`, `Paper`, `Card`, `Accordion`, `AppBar`, `Toolbar`, `Head`, `Panel` |
| Điều hướng | `Link`, `BottomNavigation`, `Breadcrumbs`, `Drawer`, `Menu`, `Menubar`, `Pagination`, `SpeedDial`, `Stepper`, `Tabs` |
| Overlay và tiện ích | `Modal`, `Popover`, `Popper`, `Portal`, `ClickAwayListener`, `NoSsr`, `Transition`, `useMediaQuery` |
| Mở rộng | `DataGrid`, `DatePicker`, `TimePicker`, `DateTimePicker`, `BarChart`, `TreeView`, `Timeline`, `Masonry` |

## Ví dụ

```tsx
import { useState } from "react";
import { Button, Dialog, Pagination, Tabs } from "../../components/ui";

export function Example() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("overview");
  const [page, setPage] = useState(1);

  return (
    <>
      <Button type="button" onClick={() => setOpen(true)}>Xem chi tiết</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Chi tiết"
        actions={<Button type="button" onClick={() => setOpen(false)}>Đóng</Button>}
      >
        Nội dung hộp thoại
      </Dialog>
      <Tabs label="Chi tiết công việc" value={tab} onChange={setTab} options={[
        { value: "overview", label: "Tổng quan", content: <p>Nội dung tổng quan</p> },
        { value: "activity", label: "Hoạt động", content: <p>Lịch sử hoạt động</p> },
      ]} />
      <Pagination page={page} pages={10} onChange={setPage} />
    </>
  );
}
```

Dùng `Table` khi cần tự ghép các hàng và ô. `TableCell header` tạo `th` với `scope="col"`. Dùng `DataTable` khi muốn truyền `rows` và cặp `[tên cột, hàm render]`. `DataGrid` nhận `rowKey` và danh sách cột có `key`, `label`, `render`. Thêm `value: row => row.field` cho cột có thể tìm kiếm và sắp xếp. `Pagination` đếm trang từ 1.

`Button` trong form mặc định submit. Dùng `type="button"` cho nút mở hộp thoại hoặc thao tác phụ. Form controls giữ `name` và tương thích `FormData`. `Popover` và `Popper` nhận `anchor` là ref của phần tử neo. `Dialog` và `Drawer` dùng native dialog cho focus và Escape.

## Phạm vi tương thích

API thuộc HireFlow. `Autocomplete` dùng native datalist, các picker dùng input ngày/giờ của trình duyệt, `DataGrid` lọc/sắp xếp/phân trang dữ liệu phía client, `TreeView` dùng danh sách có nhánh mở rộng và `BarChart` hiển thị một dãy số không âm. `Icon` nhận hình hoặc ký hiệu từ caller.

Bộ này chưa có thư viện icon đóng gói sẵn, khởi tạo color scheme trước hydration, API/variants/slots tương thích Material UI, virtualization, chỉnh sửa ô, date range picker hoặc bộ biểu đồ nhiều loại như MUI X.
