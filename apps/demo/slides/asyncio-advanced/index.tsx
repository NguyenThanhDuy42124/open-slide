import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import { useSlidePageNumber } from '@open-slide/core';

/**
 * CLAUDE EDITORIAL DESIGN SYSTEM
 * Based on C:\Users\DTVS\DESIGN.md
 */
export const design: DesignSystem = {
  palette: {
    bg: '#faf9f5', // Cream canvas
    text: '#141413', // Ink
    accent: '#cc785c', // Coral
  },
  fonts: {
    display: '"Tiempos Headline", "Copernicus", Georgia, serif',
    body: '"Inter", system-ui, -apple-system, sans-serif',
  },
  typeScale: {
    hero: 160,
    body: 36,
  },
  radius: 8,
};

const muted = '#6c6a64';
const surfaceCard = '#efe9de';

const fill = {
  width: '100%',
  height: '100%',
  fontFamily: 'var(--osd-font-body)',
  backgroundColor: 'var(--osd-bg)',
  color: 'var(--osd-text)',
  display: 'flex',
  flexDirection: 'column',
  padding: '120px 160px',
} as const;

const Footer = () => {
  const { current, total } = useSlidePageNumber();
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 60,
        left: 160,
        right: 160,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: 20,
        color: muted,
        letterSpacing: '0.1em',
        borderTop: '1px solid #e6dfd8',
        paddingTop: 20,
      }}
    >
      <span>ASYNCIO CHUYÊN SÂU</span>
      <span>{String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
    </div>
  );
};

const Cover: Page = () => (
  <div style={{ ...fill, justifyContent: 'center', textAlign: 'center' }}>
    <div style={{ fontSize: 24, color: 'var(--osd-accent)', letterSpacing: '0.4em', marginBottom: 40 }}>
      PYTHON ADVANCED
    </div>
    <h1
      style={{
        fontFamily: 'var(--osd-font-display)',
        fontSize: 'var(--osd-size-hero)',
        fontWeight: 400,
        margin: '0 0 40px 0',
        lineHeight: 1,
        letterSpacing: '-0.02em',
      }}
    >
      Asyncio Chuyên Sâu
    </h1>
    <p style={{ fontSize: 48, color: muted, maxWidth: 1000, margin: '0 auto', lineHeight: 1.4 }}>
      Triển khai lập trình bất đồng bộ với Event Loop, Coroutines, Tasks & Futures
    </p>
    <div
      style={{
        marginTop: 80,
        width: 120,
        height: 4,
        background: 'var(--osd-accent)',
        margin: '80px auto 0',
      }}
    />
  </div>
);

const WhyAsyncio: Page = () => (
  <div style={fill}>
    <h2 style={{ fontFamily: 'var(--osd-font-display)', fontSize: 80, margin: '0 0 60px 0' }}>
      Tại sao dùng Asyncio?
    </h2>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80 }}>
      <div>
        <h3 style={{ color: 'var(--osd-accent)', fontSize: 40, marginBottom: 30 }}>Vấn đề của Threading</h3>
        <ul style={{ fontSize: 32, lineHeight: 1.6, paddingLeft: 30 }}>
          <li>Tốn bộ nhớ (Memory overhead) cho mỗi thread.</li>
          <li>Context switching đắt đỏ khi số lượng thread lớn.</li>
          <li>Bị giới hạn bởi Global Interpreter Lock (GIL).</li>
        </ul>
      </div>
      <div>
        <h3 style={{ color: 'var(--osd-accent)', fontSize: 40, marginBottom: 30 }}>Giải pháp Asyncio</h3>
        <ul style={{ fontSize: 32, lineHeight: 1.6, paddingLeft: 30 }}>
          <li>Single-threaded: Chạy hàng nghìn task trên 1 thread.</li>
          <li>Hiệu quả tối ưu cho các tác vụ I/O-bound.</li>
          <li>Không bị ảnh hưởng bởi GIL (vì không dùng đa luồng).</li>
        </ul>
      </div>
    </div>
    <Footer />
  </div>
);

const PillarCard = ({ index, title, desc }: { index: number; title: string; desc: string }) => (
  <div style={{ background: surfaceCard, padding: 40, borderRadius: 'var(--osd-radius)' }}>
    <div style={{ color: 'var(--osd-accent)', fontSize: 24, fontWeight: 700, marginBottom: 20 }}>0{index}</div>
    <h3 style={{ fontSize: 36, marginBottom: 20 }}>{title}</h3>
    <p style={{ fontSize: 24, lineHeight: 1.5, color: muted }}>{desc}</p>
  </div>
);

const FourPillars: Page = () => (
  <div style={fill}>
    <h2 style={{ fontFamily: 'var(--osd-font-display)', fontSize: 80, margin: '0 0 60px 0' }}>
      4 Thành phần cốt lõi
    </h2>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 32, marginTop: 40 }}>
      <PillarCard index={1} title="Event Loop" desc="Bộ điều phối trung tâm, quản lý mọi sự kiện." />
      <PillarCard index={2} title="Coroutines" desc="Hàm bất đồng bộ, có thể tạm dừng và quay lại." />
      <PillarCard index={3} title="Tasks" desc="Bao bọc Coroutine để Event Loop thực thi song song." />
      <PillarCard index={4} title="Futures" desc="Đối tượng đại diện cho kết quả chưa hoàn thành." />
    </div>
    <Footer />
  </div>
);

const EventLoop: Page = () => (
  <div style={fill}>
    <h2 style={{ fontFamily: 'var(--osd-font-display)', fontSize: 80, margin: '0 0 40px 0' }}>
      Event Loop: Trái tim của hệ thống
    </h2>
    <div style={{ display: 'flex', gap: 60, alignItems: 'center', marginTop: 40 }}>
      <div style={{ flex: 1, fontSize: 32, lineHeight: 1.6 }}>
        <p>Vận hành theo chu kỳ (Design Pattern):</p>
        <ol style={{ marginTop: 20 }}>
          <li style={{ marginBottom: 20 }}><b>Chờ sự kiện:</b> Lắng nghe từ Event Source.</li>
          <li style={{ marginBottom: 20 }}><b>Nhận sự kiện:</b> Lấy từ Queue khi luồng chính rảnh.</li>
          <li style={{ marginBottom: 20 }}><b>Gửi Handler:</b> Gọi callback tương ứng.</li>
          <li style={{ marginBottom: 20 }}><b>Lặp lại:</b> Suốt vòng đời chương trình.</li>
        </ol>
      </div>
      <div style={{ flex: 1, background: surfaceCard, padding: 60, borderRadius: 1000, aspectRatio: '1/1', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ fontSize: 40, fontWeight: 700, color: 'var(--osd-accent)' }}>
          WAIT<br/>↺<br/>DISPATCH
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

const Coroutines: Page = () => (
  <div style={fill}>
    <h2 style={{ fontFamily: 'var(--osd-font-display)', fontSize: 80, margin: '0 0 40px 0' }}>
      Coroutines: async & await
    </h2>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 20 }}>
      <div style={{ background: '#181715', padding: 40, borderRadius: 12, color: '#faf9f5', fontFamily: 'monospace', fontSize: 24 }}>
        <div style={{ color: '#8e8b82', marginBottom: 20 }}>// Native (Python 3.5+)</div>
        <span style={{ color: '#cc785c' }}>async def</span> fetch_data():<br/>
        &nbsp;&nbsp;print(<span style={{ color: '#5db8a6' }}>"Start"</span>)<br/>
        &nbsp;&nbsp;<span style={{ color: '#cc785c' }}>await</span> asyncio.sleep(<span style={{ color: '#e8a55a' }}>2</span>)<br/>
        &nbsp;&nbsp;<span style={{ color: '#cc785c' }}>return</span> data
      </div>
      <div style={{ fontSize: 32, lineHeight: 1.6 }}>
        <h3 style={{ color: 'var(--osd-accent)', marginBottom: 20 }}>Đặc tính quan trọng:</h3>
        <ul style={{ paddingLeft: 30 }}>
          <li><b>Tạm dừng:</b> Giải phóng CPU khi gặp I/O (await).</li>
          <li><b>Pipeline:</b> Tự liên kết với nhau thành luồng xử lý.</li>
          <li><b>Đơn luồng:</b> Chạy đồng thời nhưng không song song thực thụ (concurrent but not parallel).</li>
        </ul>
      </div>
    </div>
    <Footer />
  </div>
);

const Tasks: Page = () => (
  <div style={fill}>
    <h2 style={{ fontFamily: 'var(--osd-font-display)', fontSize: 80, margin: '0 0 60px 0' }}>
      Quản lý Task
    </h2>
    <p style={{ fontSize: 40, marginBottom: 40 }}>Task bao bọc Coroutine để lên lịch thực thi.</p>
    <div style={{ background: surfaceCard, padding: 40, borderRadius: 12, fontSize: 32, lineHeight: 1.6 }}>
      <code style={{ display: 'block', marginBottom: 20 }}>
        <span style={{ color: 'var(--osd-accent)' }}>task</span> = asyncio.create_task(my_coro())
      </code>
      <p>Cho phép:</p>
      <ul style={{ paddingLeft: 40 }}>
        <li>Hủy bỏ tác vụ với <code>task.cancel()</code></li>
        <li>Kiểm tra trạng thái <code>task.done()</code></li>
        <li>Chạy đồng loạt với <code>asyncio.gather(*tasks)</code></li>
      </ul>
    </div>
    <Footer />
  </div>
);

const Futures: Page = () => (
  <div style={fill}>
    <h2 style={{ fontFamily: 'var(--osd-font-display)', fontSize: 80, margin: '0 0 40px 0' }}>
      Asyncio Future
    </h2>
    <div style={{ display: 'flex', gap: 60 }}>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 36, lineHeight: 1.5, marginBottom: 40 }}>
          Là "phiếu hẹn" cho một kết quả sẽ có trong tương lai.
        </p>
        <div style={{ borderLeft: '4px solid var(--osd-accent)', paddingLeft: 40 }}>
          <h4 style={{ fontSize: 28, textTransform: 'uppercase', color: muted, marginBottom: 10 }}>Vòng đời</h4>
          <p style={{ fontSize: 32 }}>PENDING → FINISHED / CANCELLED</p>
        </div>
      </div>
      <div style={{ flex: 1, background: surfaceCard, padding: 40, borderRadius: 12 }}>
        <h3 style={{ fontSize: 32, marginBottom: 20 }}>add_done_callback()</h3>
        <p style={{ fontSize: 24, lineHeight: 1.6, color: muted }}>
          Cho phép thực hiện side-effects (logging, notify) ngay khi Future hoàn tất mà không cần block coroutine hiện tại bằng await.
        </p>
      </div>
    </div>
    <Footer />
  </div>
);

const Summary: Page = () => (
  <div style={{ ...fill, background: '#181715', color: '#faf9f5' }}>
    <h2 style={{ fontFamily: 'var(--osd-font-display)', fontSize: 80, margin: '0 0 60px 0', color: '#cc785c' }}>
      Tổng kết
    </h2>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60 }}>
      <div style={{ fontSize: 32, lineHeight: 1.8 }}>
        <p>✅ <b>Event Loop</b> điều phối trung tâm.</p>
        <p>✅ <b>Coroutines</b> định nghĩa công việc.</p>
        <p>✅ <b>Tasks</b> quản lý và lên lịch.</p>
        <p>✅ <b>Futures</b> đại diện kết quả.</p>
      </div>
      <div style={{ fontSize: 32, lineHeight: 1.8 }}>
        <p>🚀 Phù hợp nhất cho <b>I/O-bound</b>.</p>
        <p>🛠 Dùng <code>asyncio.run()</code> để bắt đầu.</p>
        <p>📦 Tích hợp tốt với FastAPI, aiohttp.</p>
      </div>
    </div>
    <div style={{ marginTop: 'auto', textAlign: 'center', fontSize: 24, color: '#8e8b82' }}>
      Python Asyncio Deep Dive • 2026
    </div>
  </div>
);

export const meta: SlideMeta = {
  title: 'Asyncio Chuyên Sâu',
  createdAt: '2026-05-25T07:44:54.322Z',
};

export default [
  Cover,
  WhyAsyncio,
  FourPillars,
  EventLoop,
  Coroutines,
  Tasks,
  Futures,
  Summary,
] satisfies Page[];
