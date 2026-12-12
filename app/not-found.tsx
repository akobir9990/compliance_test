import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap narrow">
      <h1>Sahifa topilmadi</h1>
      <p className="muted">Havola eskirgan yoki test yopilgan boʻlishi mumkin.</p>
      <Link className="button" href="/">Testlar roʻyxatiga oʻtish</Link>
    </main>
  );
}
