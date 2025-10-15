import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { supabase } from './lib/supabaseClient'

interface TodoRow {
	id: string
	title: string
	is_complete: boolean
	created_at: string
}

function App() {
	const [todos, setTodos] = useState<TodoRow[]>([])
	const [input, setInput] = useState('')
	const [loading, setLoading] = useState(true)
	const canAdd = useMemo(() => input.trim().length > 0, [input])

	useEffect(() => {
		let isMounted = true
		async function load() {
			setLoading(true)
			const { data, error } = await supabase
				.from('todos')
				.select('*')
				.order('created_at', { ascending: false })
			if (!isMounted) return
			if (error) {
				console.error(error)
				setTodos([])
			} else {
				setTodos(data as TodoRow[])
			}
			setLoading(false)
		}
		load()
		return () => {
			isMounted = false
		}
	}, [])

	async function addTodo() {
		if (!canAdd) return
		const title = input.trim()
		setInput('')
		const { data, error } = await supabase
			.from('todos')
			.insert({ title })
			.select()
			.single()
		if (error) {
			console.error(error)
			return
		}
		setTodos((prev) => [data as unknown as TodoRow, ...prev])
	}

	async function toggleTodo(todo: TodoRow) {
		const { data, error } = await supabase
			.from('todos')
			.update({ is_complete: !todo.is_complete })
			.eq('id', todo.id)
			.select()
			.single()
		if (error) {
			console.error(error)
			return
		}
		setTodos((prev) => prev.map((t) => (t.id === todo.id ? (data as unknown as TodoRow) : t)))
	}

	async function deleteTodo(id: string) {
		const { error } = await supabase.from('todos').delete().eq('id', id)
		if (error) {
			console.error(error)
			return
		}
		setTodos((prev) => prev.filter((t) => t.id !== id))
	}

	return (
		<div style={{ maxWidth: 560, margin: '40px auto', padding: 16 }}>
			<h1>Supabase Todos</h1>
			<div style={{ display: 'flex', gap: 8 }}>
				<input
					value={input}
					onChange={(e) => setInput(e.target.value)}
					placeholder="New todo title"
					style={{ flex: 1, padding: 8 }}
				/>
				<button onClick={addTodo} disabled={!canAdd}>
					Add
				</button>
			</div>
			{loading ? (
				<p>Loading…</p>
			) : todos.length === 0 ? (
				<p>No todos yet</p>
			) : (
				<ul style={{ listStyle: 'none', padding: 0 }}>
					{todos.map((t) => (
						<li key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '1px solid #333' }}>
							<input type="checkbox" checked={t.is_complete} onChange={() => toggleTodo(t)} />
							<span style={{ flex: 1, textDecoration: t.is_complete ? 'line-through' : 'none' }}>{t.title}</span>
							<button onClick={() => deleteTodo(t.id)}>Delete</button>
						</li>
					))}
				</ul>
			)}
			<p style={{ marginTop: 24, opacity: 0.8 }}>
				Set env in <code>.env</code>, create table <code>todos</code> in Supabase, and reload.
			</p>
		</div>
	)
}

export default App
