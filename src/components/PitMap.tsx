import { Plus } from 'lucide-react'
import image from '../assets/an-son.webp'
import { Dialog } from './shared'
import './pit-map.css'

const points = [
  {
    id: 'bench',
    name: 'Tầng khai thác',
    term: 'Bench',
    text: 'Bờ mỏ được chia thành nhiều bậc. Mỗi tầng tạo mặt bằng cho thiết bị khoan, xúc và vận tải. Chiều cao tầng và chiều rộng mặt tầng phụ thuộc vào địa chất và thiết bị sử dụng.',
  },
  {
    id: 'road',
    name: 'Đường vận tải',
    term: 'Haul road',
    text: 'Xe tải đi theo tuyến đường nối các tầng để đưa quặng đến nhà máy và đất đá ra bãi thải. Khi mỏ xuống sâu, quãng đường vận tải thường dài hơn. Mô hình mẫu dùng đơn giá khai thác cố định cho mỗi tấn vật liệu.',
  },
  {
    id: 'floor',
    name: 'Đáy moong',
    term: 'Pit floor',
    text: 'Đây là phần thấp nhất của moong tại một thời điểm khai thác. Muốn tiếp cận quặng ở sâu hơn, mỏ cần bóc đất đá phía trên và duy trì đường xuống an toàn.',
  },
]

export function PitMap() {
  return (
    <figure className="pit-map" aria-label="Sơ đồ minh họa mỏ lộ thiên">
      <img
        src={image}
        width="1536"
        height="1024"
        alt="Minh họa mỏ đồng lộ thiên với các tầng và tuyến xe tải xuống đáy moong"
        fetchPriority="high"
      />
      <div className="survey" aria-hidden="true" />
      <svg className="north" viewBox="0 0 46 72" aria-hidden="true">
        <text x="23" y="11" textAnchor="middle" fill="currentColor">
          N
        </text>
        <path d="M23 19V66M0 45H46" stroke="currentColor" opacity=".6" />
        <circle cx="23" cy="45" r="16" fill="none" stroke="currentColor" opacity=".65" />
        <path d="M23 18 33 57 23 50 13 57Z" stroke="currentColor" fill="var(--forest)" />
        <path d="M23 18V50L13 57Z" fill="currentColor" />
      </svg>
      {points.map((point) => (
        <div key={point.id} className={`marker ${point.id}`}>
          <Dialog
            className="map-point"
            title={point.name}
            trigger={
              <>
                <span className="pin" />
                <svg viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    d="M0 64L50 1H100"
                    fill="none"
                    stroke="currentColor"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <span className="map-label">
                  {point.name}
                  <Plus size={14} />
                </span>
              </>
            }
          >
            <span className="eyebrow">{point.term}</span>
            <p>{point.text}</p>
          </Dialog>
        </div>
      ))}
      <figcaption>Hình minh họa</figcaption>
    </figure>
  )
}
