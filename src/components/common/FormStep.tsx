/** DUMB — un paso numerado de un formulario largo: círculo con el número (o la palomita al completarlo) y su título. */
import { Icon } from './Icon';

interface FormStepProps {
  number: number;
  title: string;
  isDone?: boolean;
  children: React.ReactNode;
}

export function FormStep({ number, title, isDone = false, children }: FormStepProps): React.ReactElement {
  return (
    <section className="cp-step">
      <div className={`cp-step-badge${isDone ? ' cp-step-badge--done' : ''}`} aria-hidden="true">
        {isDone ? <Icon name="check" size={18} /> : number}
      </div>
      <div className="cp-step-body">
        <h3>{number}. {title}</h3>
        {children}
      </div>
    </section>
  );
}
