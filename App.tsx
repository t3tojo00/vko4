import { StatusBar } from 'expo-status-bar';
import React,{useEffect, useState} from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SwipeListView } from 'react-native-swipe-list-view';
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Button } from 'react-native';
const STORAGE_KEY = 'LIST_ITEMS'
interface Item{
  id:string;
  name:string;
}
export default function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [intext, setInput] = useState('');
  useEffect(() =>{try{
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items))}catch{
          console.log("? " + JSON.stringify(items))
        };
      }, [items]);
  useEffect(() =>{
    (async()=> {
      try{
        const json =await AsyncStorage.getItem(STORAGE_KEY);
        if(json) setItems(JSON.parse(json));

      } catch (e){
      }
    })();
  },);
  const addItem = () =>{
    if(intext.trim()){
      setItems(prev =>[...prev,
        {id:Date.now().toString(),name:intext.trim()
        },
      ]);
      setInput('');
    }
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
          <View style={styles.rowFront}>
            <Text>{item.name}</Text>
          </View>
        )}
        renderHiddenItem={({item})=>(
        <View style={styles.rowBack}>
          <Button
          title="Delete"
          color="#d11a2a"
          onPress={()=>{
            setItems(prev => prev.filter(i=> i.id !== item.id))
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

