import { useCallback, useEffect, useRef, useState } from "react";
import get from "../API/api.js";
import { createRequestCache } from "../Utils/requestCache.js";
const load = createRequestCache(get);
const useLoad = (endpoint) => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const generation = useRef(0);
  const request = useCallback((force = false) => {
    const id = ++generation.current;
    setIsLoading(true);
    setError(null);
    return load(endpoint, { force })
      .then(response => {
        if (id === generation.current) setData(response);
      })
      .catch(err => {
        if (id === generation.current) setError(err);
      })
      .finally(() => {
        if (id === generation.current) setIsLoading(false);
      });
  }, [endpoint]);
  useEffect(() => {
    void request();
    return () => { generation.current++; };
  }, [request]);
  const loadData = useCallback(() => request(true), [request]);
  return { data, isLoading, error, loadData };
};
export default useLoad;
