// Simple leading-only throttle: runs at most once per `wait` ms
    function throttleLeading(fn, wait) {
      let last = 0;
      return function(...args) {
        const now = Date.now();
        if (now - last >= wait) {
          last = now;
          fn.apply(this, args);
        }
      };
    }

    // Throttle with leading + trailing: ensures one final call after burst
    function throttleLeadingTrailing(fn, wait) {
      let last = 0;
      let timeout = null;
      return function(...args) {
        const now = Date.now();
        const remaining = wait - (now - last);
        const context = this;

        if (remaining <= 0) {
          if (timeout) {
            clearTimeout(timeout);
            timeout = null;
          }
          last = now;
          fn.apply(context, args);
        } else if (!timeout) {
          timeout = setTimeout(() => {
            last = Date.now();
            timeout = null;
            fn.apply(context, args);
          }, remaining);
        }
      };
    }

    // Demo handlers
    const scrollCounter = document.getElementById('scrollCount');
    const mouseCounter = document.getElementById('mouseCount');
    const lastTime = document.getElementById('lastTime');
    const dot = document.getElementById('dot');

    let sCount = 0;
    let mCount = 0;

    function onScroll(e) {
      sCount++;
      scrollCounter.textContent = sCount;
      lastTime.textContent = new Date().toLocaleTimeString();
      console.log('throttled scroll', sCount);
    }

    function onMouse(e) {
      mCount++;
      mouseCounter.textContent = mCount;
      lastTime.textContent = new Date().toLocaleTimeString();
      // move the dot to show position
      dot.style.transform = `translate(${e.clientX - 10}px, ${e.clientY - 10}px)`;
    }

    // Choose throttle and wait time (ms)
    const WAIT = 200;
    const throttledScroll = throttleLeading(onScroll, WAIT);
    const throttledMouse = throttleLeadingTrailing(onMouse, 60);

    // Attach raw events
    window.addEventListener('scroll', throttledScroll, { passive: true });
    window.addEventListener('mousemove', throttledMouse);