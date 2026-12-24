import * as userService from '../services/user.service.js';

export async function createUser(request, response, next) {
  try {
    const user = await userService.createUser(request.validated.body);

    response.status(201).json({
      status: 'ok',
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function listUsers(request, response, next) {
  try {
    const users = await userService.listUsers();

    response.json({
      status: 'ok',
      data: users,
    });
  } catch (error) {
    next(error);
  }
}