import Lottie from '../lottie/Lottie';
import { logo } from '../lottie/animations';

export default function AppBarNav() {
  return (
    <header className="bar">
      <Lottie className="logo" create={logo} />
      <h1>React SpringBoot Todo App</h1>
      <div className="sp" />
      <span className="chip">React</span>
      <span className="chip">TypeScript</span>
      <span className="chip">Spring Boot</span>
    </header>
  );
}
