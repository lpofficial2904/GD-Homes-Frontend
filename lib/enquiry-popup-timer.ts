/** Open once after ten seconds; defer while the visitor is using another form. */
export function scheduleEnquiryPopup(canOpen: () => boolean, onOpen: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const attempt = () => {
    if (canOpen()) onOpen();
    else timer = setTimeout(attempt, 1000);
  };
  timer = setTimeout(attempt, 10_000);
  return () => clearTimeout(timer);
}
