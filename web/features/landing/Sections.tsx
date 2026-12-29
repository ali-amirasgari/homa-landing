// web/features/landing/Sections.tsx
import styles from "./Sections.module.css";

const GAINS = [
  { title: "برای دانشجو", text: "صحنه‌ای برای نشان دادن ایده، هدف و توانمندی." },
  { title: "برای کسب‌وکار", text: "راه‌حل برای یک چالش واقعی، کشف استعداد و فرصت شراکت روی ایده‌های تازه." },
  { title: "برای جامعه", text: "زنجیره‌ای از امید که از یک هکاتون شروع می‌شود و به خانواده‌ها و آینده می‌رسد." },
] as const;

const PRIZES = [
  { team: "تیم برنده‌ی اول", amount: "۵۰۰ میلیون" },
  { team: "تیم برنده‌ی دوم", amount: "۵۰۰ میلیون" },
  { team: "تیم سوم", amount: "۱۵۰ میلیون" },
] as const;

const REASONS = [
  { title: "راه‌حل برای چالش خودتان", text: "شش تیم هم‌زمان روی مسئله‌ی واقعی کسب‌وکار شما کار می‌کنند." },
  { title: "کشف استعداد، پیش از همه", text: "دو روز کار واقعی زیر فشار، از هر مصاحبه‌ای گویاتر است." },
  { title: "شراکت زودهنگام", text: "پیش از آنکه ایده‌ای به بازار برسد، شریکش شوید." },
  { title: "برندی که با امید شناخته می‌شود", text: "نام شما کنار علم، فناوری و آینده‌ی جوانان دیده می‌شود." },
] as const;

export function TodaySection() {
  return (
    <section id="today" className={styles.section}>
      <h2 className={styles.heading}>استعدادهایی پشت درهای بسته</h2>
      <div className={styles.pair}>
        <div className={styles.lead}>
          <p>
            امروز دانشجوی ایرانی ایده دارد، توان دارد، رؤیا دارد؛ اما جایی برای نشان دادنش ندارد. <strong>بدون تجربه، کاری نیست؛ و بدون کار، تجربه‌ای به دست نمی‌آید.</strong>
          </p>
          <p>مشکل، کمبود استعداد نیست. آنچه کم است، صحنه است: پلی میان استعدادها و کسب‌وکارها.</p>
        </div>
        <p className={styles.call}>
          <strong>این آینده قطعی نیست.</strong>
          <span>می‌شود آن را تغییر داد؛ از همین امروز.</span>
        </p>
      </div>
    </section>
  );
}

export function PurposeSection() {
  return (
    <section id="homa" className={`${styles.section} ${styles.continued}`}>
      <h2 className={styles.heading}>هما: امکانی که می‌سازیم</h2>
      <p className={styles.lead}>
        در افسانه‌های ما، هما پرنده‌ی بخت است؛ سایه‌اش روی سر هر کس بیفتد، بخت به سراغش می‌آید. هکاتون هما این سایه را روی استعداد می‌اندازد: دانشجو در دو روز روی{" "}
        <strong>یک مسئله‌ی واقعی</strong> کار می‌کند و کسب‌وکار به‌جای خواندن رزومه، <strong>توانایی را در عمل می‌بیند</strong>.
      </p>
      <div className={styles.gains}>
        {GAINS.map(({ title, text }) => (
          <div key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function PrizesSection() {
  return (
    <section id="prizes" className={`${styles.section} ${styles.continued}`}>
      <h2 className={styles.heading}>جوایز</h2>
      <ul className={styles.prizes}>
        {PRIZES.map(({ team, amount }) => (
          <li key={team}>
            <strong>
              {amount} <small>تومان</small>
            </strong>
            <span>{team}</span>
          </li>
        ))}
      </ul>
      <p className={`${styles.lead} ${styles.alternative}`}>
        <strong>یا چیزی بزرگ‌تر از جایزه:</strong> دو تیم برنده می‌توانند به‌جای پول نقد، ایده‌شان را دست‌دردست کسب‌وکار پیش ببرند.
      </p>
    </section>
  );
}

export function PartnersSection() {
  return (
    <section id="partners" className={`${styles.section} ${styles.tinted}`}>
      <h2 className={styles.heading}>چرا کسب‌وکار شما کنار هما باشد؟</h2>
      <ul className={styles.reasons}>
        {REASONS.map(({ title, text }) => (
          <li key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
      <a className="btn navy" href="#join-partner">
        درخواست همکاری
      </a>
    </section>
  );
}
