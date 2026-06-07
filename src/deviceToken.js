// A random id for THIS device/browser. It is how we tell who created a list
// and who added each item, WITHOUT logins or accounts.
//
// IMPORTANT: this is only a UI-level identity. It is saved in localStorage,
// so it can be read or copied by anyone with access to this browser, and the
// database still allows anyone to delete. It stops casual deletes in the normal
// UI; it is NOT real security. Real security would need accounts + database
// rules. See the delete logic in ListPage.jsx.

export function getDeviceToken() {
  // Reuse the saved token if we already made one on this device.
  let token = localStorage.getItem('grublistDeviceToken')
  if (!token) {
    // First time on this device: make a new random token and save it.
    token = crypto.randomUUID()
    localStorage.setItem('grublistDeviceToken', token)
  }
  return token
}
