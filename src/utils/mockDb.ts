export const db = {};

const getLocalDb = () => {
  const data = localStorage.getItem('mock_db');
  return data ? JSON.parse(data) : {};
};

const setLocalDb = (data: any) => {
  localStorage.setItem('mock_db', JSON.stringify(data));
  window.dispatchEvent(new Event('mock_db_changed'));
};

const getCollection = (path: string) => {
  const dbData = getLocalDb();
  if (!dbData[path]) dbData[path] = {};
  return dbData[path];
};

export const collection = (dbInstance: any, path: string) => path;

export const doc = (dbInstance: any, path: string, id?: string) => {
  if (arguments.length === 2) {
      if(path.includes('/')) {
         const parts = path.split('/');
         return { collection: parts[0], id: parts[1] };
      }
  }
  return { collection: path, id: id || Math.random().toString(36).substring(2, 10) };
};

export const setDoc = async (docRef: any, data: any) => {
  const dbData = getLocalDb();
  if (!dbData[docRef.collection]) dbData[docRef.collection] = {};
  dbData[docRef.collection][docRef.id] = { ...data, id: docRef.id };
  setLocalDb(dbData);
};

export const updateDoc = async (docRef: any, data: any) => {
  const dbData = getLocalDb();
  if (!dbData[docRef.collection]) dbData[docRef.collection] = {};
  dbData[docRef.collection][docRef.id] = { ...dbData[docRef.collection][docRef.id], ...data };
  setLocalDb(dbData);
};

export const deleteDoc = async (docRef: any) => {
  const dbData = getLocalDb();
  if (dbData[docRef.collection]) {
    delete dbData[docRef.collection][docRef.id];
    setLocalDb(dbData);
  }
};

export const getDocs = async (collectionOrQuery: any) => {
   let path;
   let filters = [];
   if(typeof collectionOrQuery === 'string') {
       path = collectionOrQuery;
   } else {
       path = collectionOrQuery.path;
       filters = collectionOrQuery.filters;
   }
   
   const dbData = getLocalDb();
   const col = dbData[path] || {};
   let docsArr = Object.values(col);

   if (filters && filters.length > 0) {
      filters.forEach((f: any) => {
          docsArr = docsArr.filter((d: any) => d[f.field] === f.value);
      });
   }
   
   return {
       empty: docsArr.length === 0,
       docs: docsArr.map((d: any) => ({
           id: d.id,
           data: () => d
       }))
   };
};

export const query = (colPath: string, ...filters: any[]) => {
   return { path: colPath, filters };
};

export const where = (field: string, op: string, value: any) => {
   // only supporting '==' for now manually
   return { field, op, value };
};

export const onSnapshot = (collectionOrQuery: any, callback: any, errorCallback?: any) => {
   const handler = async () => {
      try {
          const res = await getDocs(collectionOrQuery);
          callback(res);
      } catch (e) {
          if (errorCallback) errorCallback(e);
      }
   };
   
   handler(); // initial fire
   window.addEventListener('mock_db_changed', handler);
   
   return () => window.removeEventListener('mock_db_changed', handler);
};

export const serverTimestamp = () => Date.now();
