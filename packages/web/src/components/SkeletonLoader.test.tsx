import { render } from '@testing-library/react';
import { SkeletonLoader } from './SkeletonLoader';

describe('SkeletonLoader', () => {
  it('renders default 3 lines', () => {
    const { container } = render(<SkeletonLoader />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.children).toHaveLength(3);
  });

  it('renders the specified number of lines', () => {
    const { container } = render(<SkeletonLoader lines={5} />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.children).toHaveLength(5);
  });

  it('renders 1 line', () => {
    const { container } = render(<SkeletonLoader lines={1} />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.children).toHaveLength(1);
  });

  it('applies given height to each line', () => {
    const { container } = render(<SkeletonLoader lines={2} height={40} />);
    const lines = container.querySelectorAll('[style*="height"]');
    lines.forEach(line => {
      expect((line as HTMLElement).style.height).toBe('40px');
    });
  });

  it('last line has reduced width', () => {
    const { container } = render(<SkeletonLoader lines={3} />);
    const wrapper = container.firstChild as HTMLElement;
    const lastLine = wrapper.lastElementChild as HTMLElement;
    expect(lastLine.style.width).toBe('70%');
  });

  it('non-last lines have 100% width', () => {
    const { container } = render(<SkeletonLoader lines={3} />);
    const wrapper = container.firstChild as HTMLElement;
    const firstLine = wrapper.firstElementChild as HTMLElement;
    expect(firstLine.style.width).toBe('100%');
  });
});
