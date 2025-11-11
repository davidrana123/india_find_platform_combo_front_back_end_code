import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { hideToast } from '../../store/uiSlice';
import { selectToast } from '../../store/selectors';
import './Toast.css';

const Toast = () => {
  const dispatch = useDispatch();
  const toast = useSelector(selectToast);

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        dispatch(hideToast());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.show, dispatch]);

  if (!toast.show) return null;

  return (
    <div className={`toast toast-${toast.type}`}>
      <p>{toast.message}</p>
      <button onClick={() => dispatch(hideToast())} className="toast-close">
        ×
      </button>
    </div>
  );
};

export default Toast;
