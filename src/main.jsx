import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const Icon = ({ name, size = 22, strokeWidth = 1.9 }) => {
  const paths = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    sliders: <><path d="M4 7h7M15 7h5M4 17h4M12 17h8"/><circle cx="13" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></>,
    home: <><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
    compass: <><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/></>,
    plus: <><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></>,
    heart: <path d="M20.8 5.7c-1.7-2.1-5-2-6.8.1l-2 2.3-2-2.3C8.2 3.7 4.9 3.6 3.2 5.7c-1.8 2.2-1.5 5.4.5 7.4L12 21l8.3-7.9c2-2 2.3-5.2.5-7.4Z"/>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c.7-4 3.3-6 8-6s7.3 2 8 6"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z"/><path d="M10 21h4"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></>,
    shield: <><path d="M12 22S20 18 20 10V5l-8-3-8 3v5c0 8 8 12 8 12Z"/><path d="m9 12 2 2 4-4"/></>,
    arrow: <><path d="M19 12H5M11 18l-6-6 6-6"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
};

const categories = [
  { title: 'مشهد مقدس', icon: '🕌', color: '#eaf8f2' },
  { title: 'کربلا و نجف', icon: '🕋', color: '#fff4df' },
  { title: 'حج و عمره', icon: '🌙', color: '#eef3ff' },
  { title: 'سوریه', icon: '✨', color: '#fff0ed' },
];

const tours = [
  { id: 1, title: 'تور هوایی مشهد مقدس', company: 'کاروان نورالرضا', city: 'تهران', duration: '۳ شب و ۴ روز', date: '۱۲ شهریور', price: '۶٬۸۰۰٬۰۰۰', image: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=900&q=85', badge: 'پیشنهاد ویژه', featured: true },
  { id: 2, title: 'کربلا ویژه اربعین', company: 'زیارتی شمیم بهشت', city: 'قم', duration: '۷ شب و ۸ روز', date: '۲۴ مرداد', price: '۱۲٬۵۰۰٬۰۰۰', image: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=900&q=85', badge: 'ظرفیت محدود' },
  { id: 3, title: 'عمره مفرده اقتصادی', company: 'کاروان آسمان هشتم', city: 'اصفهان', duration: '۱۰ شب و ۱۱ روز', date: '۱۸ مهر', price: '۴۸٬۰۰۰٬۰۰۰', image: 'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?auto=format&fit=crop&w=900&q=85', badge: 'تکمیل سریع' },
];

function App() {
  const [activeTab, setActiveTab] = useState('خانه');
  const [activeCategory, setActiveCategory] = useState('همه تورها');
  const [query, setQuery] = useState('');
  const [liked, setLiked] = useState([]);
  const [toast, setToast] = useState('');

  const visibleTours = useMemo(() => tours.filter(t => `${t.title} ${t.company} ${t.city}`.includes(query.trim())), [query]);
  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(''), 2200); };

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="location" onClick={() => notify('انتخاب شهر به‌زودی فعال می‌شود')}><Icon name="pin" size={19}/><span>تهران</span><span className="chevron">⌄</span></button>
        <div className="brand"><div className="brand-mark">ز</div><span>زیارت‌یار</span></div>
        <button className="icon-button" aria-label="اعلان‌ها" onClick={() => notify('اعلان جدیدی ندارید')}><span className="notification-dot"/><Icon name="bell"/></button>
      </header>

      <main>
        <section className="welcome"><p>سفری به یادماندنی،</p><h1>با آرامش زیارت کن</h1><p className="muted">بهترین تورهای زیارتی از شرکت‌های معتبر</p></section>

        <div className="search-row">
          <label className="search-box"><Icon name="search" size={21}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="جستجوی مقصد، کاروان یا شهر..." /></label>
          <button className="filter-button" onClick={() => notify('فیلترها به‌زودی اضافه می‌شوند')}><Icon name="sliders"/></button>
        </div>

        <section className="quick-cats">
          {categories.map(cat => <button key={cat.title} className="quick-cat" onClick={() => {setActiveCategory(cat.title); notify(`تورهای ${cat.title}`)}}><span className="cat-icon" style={{background: cat.color}}>{cat.icon}</span><span>{cat.title}</span></button>)}
        </section>

        <section className="trust-card">
          <div className="trust-icon"><Icon name="shield" size={29}/></div>
          <div><strong>سفر مطمئن با شرکت‌های معتبر</strong><p>تمام مجریان سفر در زیارت‌یار احراز هویت شده‌اند.</p></div>
          <Icon name="arrow" size={19}/>
        </section>

        <section className="tour-section">
          <div className="section-title"><div><h2>تورهای پیشنهادی</h2><p>منتخب این هفته برای شما</p></div><button onClick={() => notify('همه تورها نمایش داده شد')}>مشاهده همه <span>←</span></button></div>
          <div className="chips">
            {['همه تورها', 'هوایی', 'زمینی', 'لحظه آخری'].map(item => <button key={item} className={activeCategory === item ? 'active' : ''} onClick={() => setActiveCategory(item)}>{item}</button>)}
          </div>
          <div className="tour-list">
            {visibleTours.length ? visibleTours.map(tour => (
              <article className="tour-card" key={tour.id}>
                <div className="tour-image" style={{backgroundImage: `url(${tour.image})`}}>
                  <span className={`badge ${tour.featured ? 'green' : ''}`}>{tour.badge}</span>
                  <button aria-label="افزودن به علاقه‌مندی" className={`like ${liked.includes(tour.id) ? 'liked' : ''}`} onClick={() => setLiked(curr => curr.includes(tour.id) ? curr.filter(id => id !== tour.id) : [...curr, tour.id])}><Icon name="heart" size={20}/></button>
                </div>
                <div className="tour-body">
                  <div className="tour-heading"><h3>{tour.title}</h3><span className="verified">✓</span></div>
                  <p className="company">{tour.company}</p>
                  <div className="tour-meta"><span><Icon name="pin" size={16}/>{tour.city}</span><span><Icon name="calendar" size={16}/>{tour.date}</span><span>{tour.duration}</span></div>
                  <div className="card-footer"><div><small>شروع قیمت از</small><strong>{tour.price} <em>تومان</em></strong></div><button onClick={() => notify(`جزئیات ${tour.title}`)}>مشاهده تور</button></div>
                </div>
              </article>
            )) : <div className="empty">توری با این عبارت پیدا نشد.</div>}
          </div>
        </section>
      </main>

      <nav className="bottom-nav">
        {[['خانه','home'],['جستجو','compass'],['ثبت تور','plus'],['علاقه‌مندی','heart'],['حساب من','user']].map(([label, icon]) => <button key={label} className={activeTab === label ? 'active' : ''} onClick={() => {setActiveTab(label); if(label === 'ثبت تور') notify('پنل ثبت تور شرکت‌ها')}}><span className={label === 'ثبت تور' ? 'add-icon' : ''}><Icon name={icon} size={label === 'ثبت تور' ? 28 : 22}/></span><small>{label}</small></button>)}
      </nav>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
