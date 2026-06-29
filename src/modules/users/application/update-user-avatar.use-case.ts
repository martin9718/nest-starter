import { Injectable } from '@nestjs/common';
import { FileStorage } from '../../../shared/application/storage/file-storage';
import { UserNotFoundError } from '../domain/errors/user-not-found.error';
import { UserResponse } from '../domain/user.entity';
import { UserRepository } from '../domain/user.repository';
import { UpdateUserAvatarDto } from './dtos/update-user-avatar.dto';

@Injectable()
export class UpdateUserAvatarUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly storage: FileStorage,
  ) {}

  async execute(dto: UpdateUserAvatarDto): Promise<UserResponse> {
    const user = await this.users.findById(dto.id);
    if (!user) {
      throw new UserNotFoundError(dto.id);
    }

    const previousAvatarUrl = user.avatarUrl;

    const { url } = await this.storage.upload(dto.buffer, {
      folder: 'avatars',
      contentType: dto.contentType,
    });

    const updated = user.update({ avatarUrl: url });
    await this.users.update(updated);

    if (previousAvatarUrl) {
      await this.storage.delete(this.storage.keyFromUrl(previousAvatarUrl));
    }

    return updated.toResponse();
  }
}
