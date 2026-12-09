const links = [
  { href: "/admin/tools", label: "ابزارها", hint: "تست سرعت و ابزارهای بعدی" },
  { href: "/admin/monitoring", label: "مانیتورینگ", hint: "سئو، سرعت، دیتابیس" },
  { href: "/admin/collections/posts/create", label: "مقاله جدید", hint: "نوشته، کاور یا اسلایدر" },
  { href: "/admin/collections/posts", label: "مقاله‌ها", hint: "ویرایش و انتشار" },
  { href: "/admin/collections/media", label: "رسانه", hint: "آپلود تصویر" },
  { href: "/admin/collections/comments", label: "نظرها", hint: "تایید کامنت‌ها" },
  { href: "/admin/collections/courses", label: "دوره‌ها", hint: "پازل و باشگاه" },
  { href: "/admin/collections/products", label: "فروشگاه", hint: "محصولات" },
];

export default function BeforeDashboard() {
  return (
    <section className="puzzle-admin-hero" dir="rtl">
      <div className="puzzle-admin-hero__copy">
        <p className="puzzle-admin-hero__kicker">PUZZLE CONTROL</p>
        <h1>پنل پازل</h1>
        <p>از اینجا مقاله، تصویر، دوره و فروشگاه را مدیریت کن. برای مقاله می‌توانی یک کاور یا چند تصویر اسلایدری انتخاب کنی.</p>
      </div>
      <div className="puzzle-admin-hero__grid">
        {links.map((link) => (
          <a key={link.href} href={link.href}>
            <strong>{link.label}</strong>
            <span>{link.hint}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
