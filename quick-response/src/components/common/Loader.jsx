import { useSelector } from 'react-redux';
import { selectLoading } from '../../store/selectors';
import './Loader.css';

const Loader = () => {
  const loading = useSelector(selectLoading);

  if (!loading) return null;

  return (
    <div className="loader-overlay">
      <div className="loader-spinner"></div>
    </div>
  );
};

export default Loader;
