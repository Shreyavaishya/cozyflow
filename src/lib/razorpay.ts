declare global { interface Window { Razorpay?: any } }

let loading: Promise<boolean> | null = null;
export const loadRazorpay = (): Promise<boolean> => {
  if (window.Razorpay) return Promise.resolve(true);
  if (loading) return loading;
  loading = new Promise<boolean>((resolve) => {
    const s = document.createElement('script');
    const finish = (ok: boolean) => {
      clearTimeout(timeout);
      s.onload = null;
      s.onerror = null;
      if (!ok) s.remove();
      resolve(ok);
    };
    const timeout = setTimeout(() => finish(false), 15000);
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => finish(!!window.Razorpay);
    s.onerror = () => finish(false);
    document.body.appendChild(s);
  }).finally(() => { loading = null; });
  return loading;
};
