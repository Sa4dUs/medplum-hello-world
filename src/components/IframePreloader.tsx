import { Fragment, JSX } from 'react';
import { getConfig } from '../config';

interface IframePreloaderProps {
  id: string;
}

export function IframePreloader({ id }: IframePreloaderProps): JSX.Element {
  console.log('IframePreloader: ', id);
  if (!id) {
    return <Fragment />;
  }

  const dashboardUrl = `${getConfig().api_url}/dashboard/${id}`;

  return (
    <iframe
      src={dashboardUrl}
      title={`CKD Dashboard Preloader`}
      style={{
        width: '1px',
        height: '1px',
        position: 'fixed',
        top: '-9999px',
        left: '-9999px',
        border: 'none',
        visibility: 'hidden',
        zIndex: -1,
        pointerEvents: 'none',
      }}
    />
  );
}
