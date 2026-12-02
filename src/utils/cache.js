export async function cacheImage(url) {
  if (!url) return null;
  const cacheKey = `img_cache_${url}`;
  
  const cached = localStorage.getItem(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(url);
    if (!res.ok) return url;
    const blob = await res.blob();
    
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result;
        try {
          localStorage.setItem(cacheKey, base64);
        } catch (e) {
          console.warn('Кэш localStorage переполнен, картинка не сохранена');
        }
        resolve(base64);
      };
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    return url;
  }
}