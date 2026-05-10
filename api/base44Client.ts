import { createClient } from '@base44/sdk';

// Base client for type definitions, but we will proxy it
const baseClient = createClient({
  appId: "69260a0a512bfa164a5fe668",
  headers: {
    "api_key": "a09328b5f6fe4677bf3286cfdb2bd7b4"
  }
});

/**
 * Creates a generic LocalStorage-based mock for a given entity name.
 * This ensures the app works entirely client-side, avoiding Network Errors.
 */
const createLocalMock = (entityName: string) => {
  const storageKey = `base44_mock_${entityName.toLowerCase()}`;

  const getItems = () => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]');
    } catch (e) {
      return [];
    }
  };

  const setItems = (items: any[]) => {
    localStorage.setItem(storageKey, JSON.stringify(items));
  };

  return {
    list: async (params?: any) => {
      let items = getItems();
      
      if (params?.q) {
        try {
          const q = typeof params.q === 'string' ? JSON.parse(params.q) : params.q;
          Object.keys(q).forEach(key => {
            if (key === 'created_by') {
              items = items.filter((i: any) => i.created_by === q.created_by);
            } else {
              items = items.filter((i: any) => i[key] === q[key]);
            }
          });
        } catch (e) {
          console.error(`Error parsing query in mock ${entityName}.list`, e);
        }
      }

      if (params?.limit) {
        items = items.slice(0, params.limit);
      }

      return items;
    },
    filter: async (params?: any) => {
      let items = getItems();
      if (params) {
        Object.keys(params).forEach(key => {
          items = items.filter((i: any) => i[key] === params[key]);
        });
      }
      return items;
    },
    create: async (data: any) => {
      const items = getItems();
      const newItem = { 
        ...data, 
        id: Math.random().toString(36).substr(2, 9),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      items.push(newItem);
      setItems(items);
      return newItem;
    },
    update: async (id: string, data: any) => {
      let items = getItems();
      let updatedItem = null;
      items = items.map((i: any) => {
        if (i.id === id) {
          updatedItem = { ...i, ...data, updated_at: new Date().toISOString() };
          return updatedItem;
        }
        return i;
      });
      setItems(items);
      return updatedItem || { id, ...data };
    },
    delete: async (id: string) => {
      let items = getItems();
      items = items.filter((i: any) => i.id !== id);
      setItems(items);
      return { success: true };
    },
    get: async (id: string) => {
      const items = getItems();
      return items.find((i: any) => i.id === id) || null;
    }
  };
};

// Cache for mocks to ensure we return the same object for each entity
const mockCache: Record<string, any> = {};

// Wrap the client in a proxy to safely intercept ALL entity calls
export const base44 = new Proxy(baseClient, {
  get(target, prop, receiver) {
    if (prop === 'entities') {
      const entities = (target as any).entities;
      return new Proxy(entities, {
        get(entitiesTarget, entityProp, entitiesReceiver) {
          const entityName = String(entityProp);
          
          if (!mockCache[entityName]) {
            mockCache[entityName] = createLocalMock(entityName);
          }
          
          return mockCache[entityName];
        }
      });
    }
    return Reflect.get(target, prop, receiver);
  }
}) as any;
