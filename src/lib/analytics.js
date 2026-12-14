/** Google Analytics for Firebase, started once the page is idle. */
export async function startAnalytics() {
  if (import.meta.env.DEV) return; // keep local testing out of the reports
  const [{ app }, { getAnalytics, isSupported }] = await Promise.all([import('./firebase.js'), import('firebase/analytics')]);
  if (await isSupported()) getAnalytics(app);
}
