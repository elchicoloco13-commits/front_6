import {useState, useEffect} from 'react';

function Users() {
    const [users, setUsers] = useState([]);

    useEffect(() => {
        fetch("https://front6.edukacija.online/backend/wp-json/wp/v2/users")
            .then(res => res.json())
            .then(data => setUsers(data))
            .catch(err => console.error(err));
    }, []);

    return (
        <div className="container mt-4">
            <h1>WordPress Users</h1>
            <table className="table table-striped table-bordered">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Slug</th>
                        <th>Profile Link</th>
                        <th>Avatar</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        users.map(user => {
                            return (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td>{user.name}</td>
                                    <td>{user.slug}</td>
                                    <td>
                                        <a href={user.link} target="_blank" rel="noreferrer">
                                            {user.link}
                                        </a>
                                    </td>
                                    <td>
                                        <img 
                                            src={user.avatar_urls['48']} 
                                            alt={user.name} 
                                            className="rounded-circle"
                                            width="32" 
                                            height="32" 
                                        />
                                    </td>
                                </tr>
                            );
                        })
                    }
                </tbody>
            </table>
        </div>
    );
}

export default Users;