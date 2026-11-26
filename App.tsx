
import React,{useEffect, useState} from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SwipeListView } from 'react-native-swipe-list-view';
import { Button } from 'react-native';
import { Item } from './Item';
import * as SQLite from 'expo-sqlite';

export default function App() {
  const[db,setDb] = useState<SQLite.SQLiteDatabase | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [intext, setInput] = useState('');

async function initDB() {
      const database = await SQLite.openDatabaseAsync('items.db');
      setDb(database);

      await database.execAsync('CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, checked BOOL DEFAULT 0)');
      console.log(db + "initiated");
      loadTasks(database);
    }


  useEffect(()=>{
    initDB();
  },[]);
  const loadTasks = async (database:SQLite.SQLiteDatabase)=>{
    const result = await database.getAllAsync<Item>('SELECT * FROM tasks ORDER BY id DESC');
    setItems(result);
  }

  const DeleteItem = async(id:number) =>{
    if(!db) return;
    console.log("deleting item id ", id, " from", db)
    await db.runAsync('DELETE FROM tasks WHERE id = ?', id);
    loadTasks(db);
  }


  const addItem = async() =>{
    if(!intext.trim()||(!db)) return;
      const id =items.length.toString();
      const item : Item={id,name:intext,checked:false}
      setItems([...items,item])
      await db.runAsync('INSERT INTO tasks VALUES (?,?,?)',item.id,item.name,item.checked);
      setInput('');
      console.log("inserted ", item, " into ", db );
      loadTasks(db);
  }
  const changeItemState = async(id:number)=>{
    if(!db)return;
    await db.runAsync('UPDATE tasks SET checked = ~checked WHERE id = (?)',id,);
    loadTasks(db);
  }
  return (
    <GestureHandlerRootView>
      <View style={styles.container}>
        <Text style={styles.title}>Test list</Text>
        <View>
          <TextInput
          value={intext}
          onChangeText={setInput}
          placeholder="Add text"
          >
          </TextInput>
          <Button title="add" onPress={addItem}/>
        </View>
        <SwipeListView
        disableRightSwipe
        rightOpenValue={-100}
        stopRightSwipe={-150}
        data={items}
        keyExtractor={item=>item.id}
        renderItem={({item})=>(
            <View style={styles.rowFront} >
              <Button title ="linethrough not working, changes color" onPress={()=> changeItemState(parseInt(item.id))}></Button>
              <Text  style ={item.checked != false ? {color:"red",textDecorationLine:"line-through"}:{}}>{item.name}</Text>
            </View>
        )}
        renderHiddenItem={({item})=>(
        <View style={styles.rowBack}>
          <Button
          title="Delete"
          color="#d11a2a"
          onPress={()=>{
            setItems(prev => prev.filter(i=> i.id !== item.id))
            DeleteItem(parseInt(item.id))
          }}
          ></Button>
        </View>
        )
        }
        >
        </SwipeListView>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop:60,
    paddingHorizontal:16,

  },
  rowBack: {
  alignItems: 'center',
  flex: 1,
  flexDirection: 'row',
  justifyContent: 'flex-end', // Kohdistaa napit oikeaan reunaan
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  rowFront: {
    backgroundColor: '#f9f9f9',
    borderBottomWidth: 1,
    borderColor: '#eee',
    padding: 16,
  },
  input:{
    borderWidth:1,
    borderRadius:2,
  }
});

