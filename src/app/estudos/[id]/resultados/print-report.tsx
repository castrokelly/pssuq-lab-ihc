"use client";

export default function PrintReport() {
  function print() {
    const distribution = document.querySelector<HTMLDetailsElement>("details[data-distribution]");
    const wasOpen = distribution?.open;
    if (distribution) distribution.open = true;
    window.addEventListener("afterprint", () => {
      if (distribution) distribution.open = Boolean(wasOpen);
    }, { once: true });
    window.print();
  }

  return <button type="button" className="study-link-button" onClick={print}>Imprimir / salvar em PDF</button>;
}
