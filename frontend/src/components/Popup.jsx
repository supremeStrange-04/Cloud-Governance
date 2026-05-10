import React, { useEffect } from 'react';

const Popup = ({
  show,
  title,
  message,
  onOk,
  onCancel,
  okText = 'OK',
  cancelText = 'Cancel',
  variant = 'primary',
}) => {
  if (!show) return null;

  useEffect(() => {
    document.body.classList.add('modal-open');
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, []);

  return (
    <>
      <div className="modal show d-block" tabIndex="-1" role="dialog" style={{ overflow: 'hidden' }}>
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{title || 'Confirmation'}</h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={onCancel} />
            </div>
            <div className="modal-body" style={{ wordWrap: 'break-word', overflowWrap: 'break-word' }}>
              {message}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onCancel}>
                {cancelText}
              </button>
              <button type="button" className={`btn btn-${variant}`} onClick={onOk}>
                {okText}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}></div>
    </>
  );
};

export default Popup;
