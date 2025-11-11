import { useSelector, useDispatch } from 'react-redux';
import { closeModal } from '../../store/uiSlice';
import { selectModal } from '../../store/selectors';
import './Modal.css';

const Modal = () => {
  const dispatch = useDispatch();
  const modal = useSelector(selectModal);

  if (!modal.isOpen) return null;

  return (
    <div className="modal-overlay" onClick={() => dispatch(closeModal())}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={() => dispatch(closeModal())}>
          ×
        </button>
        <div className="modal-body">
          {modal.data}
        </div>
      </div>
    </div>
  );
};

export default Modal;
