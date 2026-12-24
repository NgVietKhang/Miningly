import { BookOpen } from 'lucide-react'
import { Dialog, number, type ProjectView } from './shared'
import { production } from '../domain/production'

export function Method({ project, selected }: Pick<ProjectView, 'selected' | 'project'>) {
  const { assumptions } = project
  const { movedT, recoveredCuT } = production(selected, assumptions)
  return (
    <Dialog
      className="method-link"
      title={`Cách tính · Năm ${selected.year}`}
      trigger={
        <>
          <BookOpen size={17} />
          Cách tính
        </>
      }
    >
      <p>{project.name} · Dữ liệu giả lập. Tất cả khối lượng đều tính bằng tấn hệ mét.</p>
      <h3>Tổng lượng khai thác</h3>
      <p>
        Cộng khối lượng quặng và đất đá bóc để đối chiếu với công suất mỏ. Nhà máy tuyển chỉ tiếp
        nhận quặng.
      </p>
      <p className="formula">
        {number(selected.ore_t)} + {number(selected.waste_t)} = <b>{number(movedT)} t</b>
      </p>
      <h3>Đồng thu hồi</h3>
      <p>
        Nhân lượng quặng với hàm lượng Cu và tỷ lệ thực thu qua tuyển. Mô hình giả định toàn bộ
        quặng được tuyển ngay trong năm.
      </p>
      <p className="formula">
        {number(selected.ore_t)} × {number(selected.cu_grade_pct, 2)}% ×{' '}
        {number(assumptions.cu_recovery_pct)}% = <b>{number(recoveredCuT)} t Cu</b>
      </p>
      <p className="hint">
        Lịch mẫu chỉ phục vụ học tập. Hình minh họa không thể hiện địa hình thực hoặc trình tự khai
        thác đã được thẩm định.
      </p>
    </Dialog>
  )
}
