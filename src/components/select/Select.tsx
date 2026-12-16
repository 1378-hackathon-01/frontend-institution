import { useId } from 'react';
import * as bi from 'react-bootstrap-icons';
import { createClassName } from 'common/helpers';
import { Box } from 'components';
import './style.scss';

interface IProps {
  children?: React.ReactNode | React.ReactNode[];
  label?: string;
  icon?: React.ReactNode;
  value?: string;
  name?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

function Select(props: IProps) {
  const id = useId();
  const className = createClassName('select-P6sk', props.icon != null ? 'iconed-fC7R' : null);

  return (
    <div className='select-box-TaOg'>
      {props.label != null && <label className='label-dmno' htmlFor={id}>{props.label}</label>}
      <Box
        variant='darker'
        shadow='inside'
      >
        <div className='select-container-Slxr'>
          {props.icon != null && <div className='icon-y4Pi'>{props.icon}</div>}
          <div className='chevron-icon-hYbC'>
            <bi.ChevronDown />
          </div>
          <select
            id={id}
            name={props.name}
            disabled={props.disabled}
            className={className}
            value={props.value}
            onChange={(e) => props.onChange?.(e.target.value)}
          >
            {props.children}
          </select>
        </div>
      </Box>
    </div>
  );
}

export default Select;
