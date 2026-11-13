import { ArrowUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Tip from './Tip';

const BackToTop = () => {
  const [isVisible, setIsVisible] = useState(false);
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;

      setIsVisible(window.scrollY > 560);
      linkRef.current?.style.setProperty(
        '--progress',
        Math.min(Math.max(progress, 0), 1).toFixed(3),
      );
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <Tip label="Back to top" side="left">
      <a
        ref={linkRef}
        href="#home"
        tabIndex={isVisible ? 0 : -1}
        aria-hidden={!isVisible}
        data-visible={isVisible || undefined}
        onClick={() =>
          document.getElementById('home')?.focus({ preventScroll: true })
        }
        className="back-to-top"
        aria-label="Back to top"
      >
        <ArrowUp size={18} />
      </a>
    </Tip>
  );
};

export default BackToTop;
