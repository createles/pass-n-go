import { PassNGoCaptcha } from './PassNGoCaptcha.jsx';

if (typeof window !== 'undefined') {
  const cssFile = './PassNGoCaptcha.css';
  import(/* @vite-ignore */ cssFile).catch(() => {});
}

export { PassNGoCaptcha };
export default PassNGoCaptcha;
