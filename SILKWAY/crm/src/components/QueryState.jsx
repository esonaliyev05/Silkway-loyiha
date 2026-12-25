import ErrorState from './ErrorState';
import Loader from './Loader';

/** So'rov tugaguncha yuklanish, xatoda qayta urinish */
const QueryState = ({ query, children }) => {
  if (query.data) return children(query.data);
  if (query.isError) return <ErrorState message={query.error.message} onRetry={query.refetch} />;
  return <Loader />;
};

export default QueryState;
